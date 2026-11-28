// Install alongside the bound CRM script. Dispatch only the provider operation
// to handleCrmAbProviderUpsert_ after parsing the existing webhook body.
const CRM_AB_PROVIDER_OPERATION_ = 'ab_provider_upsert_v1';
const CRM_AB_PROVIDER_SHEET_ = 'CRM Leads';
const CRM_AB_PROVIDER_REFERENCE_COLUMN_ = 41;
const CRM_AB_PROVIDER_REFERENCE_HEADER_ = 'Referencia A/B webhooks';
const CRM_AB_PROVIDER_LEDGER_ = '_Eventos A-B';
const CRM_AB_PROVIDER_LEDGER_HEADERS_ = ['Proveedor', 'ID evento', 'ID Lead', 'Fecha evento'];
const CRM_AB_PROVIDER_REFERENCE_PATTERN_ = 'AGAB1:(control|landing_2):([0-9]{13}):([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})';
const CRM_AB_PROVIDER_REFERENCE_ = new RegExp('^' + CRM_AB_PROVIDER_REFERENCE_PATTERN_ + '$', 'i');
const CRM_AB_PROVIDER_FORM_NOTES_ = new RegExp(
  '^(?:(?:Empresa / estudio|Perfil profesional|Perfil|Tipo de proyecto|Estado del proyecto|Dimensiones|Inversión prevista|Medidas|Tipo solicitado): [^|]* \\| )*'
  + '(?:Mensaje: |Información solicitada: )?Medidas del espacio: [^|\\r\\n]* \\| Referencia A/B: ('
  + CRM_AB_PROVIDER_REFERENCE_PATTERN_ + ')(?: \\| |$)', 'i',
);
const CRM_AB_PROVIDER_CONTACT_NOTES_ = new RegExp('(?:^|\\r?\\n)Referencia A/B: (' + CRM_AB_PROVIDER_REFERENCE_PATTERN_ + ')(?=\\r?\\n|$)', 'ig');
const CRM_AB_PROVIDER_EVENT_ID_ = /^[a-z0-9][a-z0-9_:/+.=-]{0,299}$/i;
const CRM_AB_PROVIDER_LEAD_ID_ = /^[a-z0-9][a-z0-9_-]{0,79}$/i;
const CRM_AB_PROVIDER_MAX_AGE_ = 30 * 24 * 60 * 60 * 1000;
const CRM_AB_PROVIDER_CLOCK_SKEW_ = 5 * 60 * 1000;

function crmAbProviderEmail_(value) {
  if (typeof value !== 'string') return '';
  const email = value.trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : '';
}

function crmAbProviderPhone_(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return '';
  const number = String(value).trim().replace(/[\s().-]/g, '');
  if (/^[6789]\d{8}$/.test(number)) return '+34' + number;
  const hasInternationalPrefix = /^(?:00|\+)/.test(number);
  const international = number.replace(/^(?:00|\+)?/, '+');
  return /^\+[1-9]\d{6,14}$/.test(international) && (hasInternationalPrefix || number.length >= 10) ? international : '';
}

function crmAbProviderSecretsMatch_(provided, expected) {
  if (typeof provided !== 'string' || typeof expected !== 'string' || !expected) return false;
  let difference = provided.length ^ expected.length;
  for (let index = 0; index < expected.length; index++) {
    difference |= provided.charCodeAt(index) ^ expected.charCodeAt(index);
  }
  return difference === 0;
}

function crmAbProviderParse_(payload) {
  const { provider, eventId, previousEventId, occurredAt } = payload;
  if (provider !== 'whatsapp' && provider !== 'calendly') return null;
  if (typeof eventId !== 'string' || !CRM_AB_PROVIDER_EVENT_ID_.test(eventId)) return null;
  if (previousEventId !== undefined && (provider !== 'calendly' || previousEventId === eventId
    || typeof previousEventId !== 'string' || !CRM_AB_PROVIDER_EVENT_ID_.test(previousEventId))) return null;
  if (typeof occurredAt !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?(?:Z|[+-]\d\d:\d\d)$/.test(occurredAt)) return null;
  const occurred = Date.parse(occurredAt);
  if (!Number.isFinite(occurred) || occurred <= 0 || occurred > Date.now() + CRM_AB_PROVIDER_CLOCK_SKEW_) return null;

  const match = typeof payload.abReference === 'string' && payload.abReference.match(CRM_AB_PROVIDER_REFERENCE_);
  const age = match ? occurred - Number(match[2]) : Infinity;
  const reference = age >= -CRM_AB_PROVIDER_CLOCK_SKEW_ && age < CRM_AB_PROVIDER_MAX_AGE_
    ? ['AGAB1', match[1].toLowerCase(), match[2], match[3].toLowerCase()].join(':') : '';
  return {
    provider, eventId, previousEventId, occurredAt: new Date(occurred).toISOString(),
    email: crmAbProviderEmail_(payload.email),
    phone: crmAbProviderPhone_(payload.phone),
    name: typeof payload.name === 'string' ? payload.name.replace(/[\r\n\u0000]/g, ' ').trim().slice(0, 120) : '',
    reference,
  };
}

function crmAbProviderGetLedger_(spreadsheet) {
  let ledger = spreadsheet.getSheetByName(CRM_AB_PROVIDER_LEDGER_);
  if (!ledger) ledger = spreadsheet.insertSheet(CRM_AB_PROVIDER_LEDGER_);
  const header = ledger.getRange(1, 1, 1, CRM_AB_PROVIDER_LEDGER_HEADERS_.length);
  const empty = ledger.getLastRow() === 0;
  if (empty) header.setValues([CRM_AB_PROVIDER_LEDGER_HEADERS_]);
  const actual = header.getDisplayValues()[0];
  if (CRM_AB_PROVIDER_LEDGER_HEADERS_.some((label, index) => actual[index] !== label)) return null;
  const visible = !ledger.isSheetHidden();
  if (visible) ledger.hideSheet();
  if (empty || visible) SpreadsheetApp.flush();
  return ledger;
}

function crmAbProviderFindLead_(sheet, event, previousLeadId) {
  const rowCount = sheet.getLastRow() - 1;
  if (rowCount < 1) return {};
  const ids = sheet.getRange(2, 1, rowCount, 1).getDisplayValues();
  const contacts = sheet.getRange(2, 4, rowCount, 2).getDisplayValues();
  const rows = new Set();
  for (let index = 0; index < rowCount; index++) {
    if ((event.email && crmAbProviderEmail_(contacts[index][0]) === event.email)
      || (event.phone && crmAbProviderPhone_(contacts[index][1]) === event.phone)
      || (previousLeadId && ids[index][0] === previousLeadId)) rows.add(index);
  }
  if (rows.size > 1) return { conflict: true };
  if (rows.size === 0) return {};
  const index = rows.values().next().value;
  const leadId = ids[index][0];
  if (!CRM_AB_PROVIDER_LEAD_ID_.test(leadId) || ids.filter(([id]) => id === leadId).length !== 1) return { conflict: true };
  return { leadId, row: index + 2 };
}

function crmAbProviderSavedReference_(notes, channel) {
  const formReference = notes.match(CRM_AB_PROVIDER_FORM_NOTES_);
  if (formReference) return formReference[1];
  if (channel !== 'WhatsApp' && channel !== 'Calendly') return '';
  const references = [...new Set(Array.from(notes.matchAll(CRM_AB_PROVIDER_CONTACT_NOTES_), match => match[1]))];
  return references.length < 2 ? references[0] || '' : null;
}

// A createLead adapter is optional and runs with the project lock already held.
// Enable it only when normal form ingestion shares this lock and identity rules.
// The adapter must write one native CRM row and return its stable lead ID.
function handleCrmAbProviderUpsert_(payload, { expectedSecret, spreadsheet, createLead } = {}) {
  if (payload?.operation !== CRM_AB_PROVIDER_OPERATION_) return null;
  if (Object.prototype.hasOwnProperty.call(payload, 'secret')
    || !crmAbProviderSecretsMatch_(payload.providerSecret, expectedSecret)) {
    return { ok: false, retryable: false, error: 'forbidden' };
  }
  const event = crmAbProviderParse_(payload);
  if (!event) return { ok: false, retryable: false, error: 'invalid_provider_event' };

  const result = outcome => ({ ok: true, outcome });
  const retry = error => ({ ok: false, retryable: true, error });
  let lock;
  let locked = false;
  try {
    lock = LockService.getScriptLock();
    locked = lock.tryLock(8000);
    if (!locked) return retry('lock_busy');
    const sheet = spreadsheet.getSheetByName(CRM_AB_PROVIDER_SHEET_);
    if (!sheet || sheet.getMaxColumns() < CRM_AB_PROVIDER_REFERENCE_COLUMN_) return retry('crm_schema');
    const [header] = sheet.getRange(1, 1, 1, CRM_AB_PROVIDER_REFERENCE_COLUMN_).getDisplayValues();
    if (header[0] !== 'ID Lead' || header[3] !== 'Email' || header[4] !== 'Teléfono' || header[7] !== 'Canal entrada'
      || header[26] !== 'Notas' || header[CRM_AB_PROVIDER_REFERENCE_COLUMN_ - 1] !== CRM_AB_PROVIDER_REFERENCE_HEADER_) return retry('crm_schema');

    const ledger = crmAbProviderGetLedger_(spreadsheet);
    if (!ledger) return retry('event_ledger_schema');
    const ledgerCount = ledger.getLastRow() - 1;
    const ledgerEntries = ledgerCount > 0 ? ledger.getRange(2, 1, ledgerCount, 3).getDisplayValues() : [];
    const prior = ledgerEntries.filter(([provider, eventId]) => provider === event.provider && eventId === event.previousEventId);
    if (prior.length > 1) return result('conflict');
    if (ledgerEntries.some(([provider, eventId]) => provider === event.provider && eventId === event.eventId)) return result('duplicate');

    const previousLeadId = prior[0]?.[2];
    let lead = crmAbProviderFindLead_(sheet, event, previousLeadId);
    if (lead.conflict || (previousLeadId && lead.leadId !== previousLeadId)) return result('conflict');

    let outcome = 'unchanged';
    if (!lead.leadId) {
      if (typeof createLead !== 'function' || event.previousEventId || !event.reference || (!event.email && !event.phone)) return result('unmatched');
      const createdLeadId = createLead(event, sheet);
      SpreadsheetApp.flush();
      lead = crmAbProviderFindLead_(sheet, event, createdLeadId);
      if (!createdLeadId || lead.conflict || lead.leadId !== createdLeadId) return retry('crm_create_unconfirmed');
      outcome = 'created';
    }

    const referenceCell = sheet.getRange(lead.row, CRM_AB_PROVIDER_REFERENCE_COLUMN_);
    const existingReference = referenceCell.getDisplayValue().trim();
    const notes = sheet.getRange(lead.row, 27).getDisplayValue();
    const channel = sheet.getRange(lead.row, 8).getDisplayValue();
    const savedReference = crmAbProviderSavedReference_(notes, channel);
    if ((existingReference && !CRM_AB_PROVIDER_REFERENCE_.test(existingReference)) || savedReference === null) return result('conflict');
    if (existingReference && savedReference && existingReference.toLowerCase() !== savedReference.toLowerCase()) return result('conflict');
    const shouldRecordReference = !existingReference && !savedReference && event.reference;
    if (shouldRecordReference) {
      referenceCell.setValue(event.reference);
      if (outcome !== 'created') outcome = 'updated';
    }
    // Make the contact write recoverable before recording the event as complete.
    SpreadsheetApp.flush();
    if (shouldRecordReference && referenceCell.getDisplayValue().trim() !== event.reference) return retry('crm_reference_unconfirmed');
    ledger.appendRow([event.provider, event.eventId, lead.leadId, event.occurredAt]);
    SpreadsheetApp.flush();
    return result(outcome);
  } catch {
    return retry('provider_upsert_unconfirmed');
  } finally {
    if (locked) lock.releaseLock();
  }
}
