// Install with crm-ab-provider.gs. Rename the existing doPost(e) to
// formDoPost_(e), keeping its body and native CRM helpers. Initialise AO in
// CRM Leads with the header `Referencia A/B webhooks` before enabling this entry.
function doPost(event) {
  let payload;
  try { payload = JSON.parse(event?.postData?.contents || '{}'); } catch { /* Legacy input handling below. */ }

  let expectedSecret;
  try {
    expectedSecret = PropertiesService.getScriptProperties().getProperty('CRM_WEBHOOK_SECRET');
  } catch {
    const error = payload?.operation === CRM_AB_PROVIDER_OPERATION_ ? 'provider_post_unconfirmed' : 'form_post_unconfirmed';
    return crmAbProviderJson_({ ok: false, retryable: true, error });
  }

  if (payload?.operation === CRM_AB_PROVIDER_OPERATION_) {
    try {
      return crmAbProviderJson_(handleCrmAbProviderUpsert_(payload, {
        expectedSecret,
        spreadsheet: SpreadsheetApp.getActiveSpreadsheet(),
        createLead: crmAbCreateNativeProviderLead_,
      }));
    } catch {
      return crmAbProviderJson_({ ok: false, retryable: true, error: 'provider_post_unconfirmed' });
    }
  }

  // Let the original handler report parse/auth failures without contending for the write lock.
  if (!crmAbProviderSecretsMatch_(payload?.secret, expectedSecret)) return formDoPost_(event);
  // The existing form still decides how to record each new submission.
  // Giving it the same lock makes row and ID allocation safe against provider writes.
  let lock;
  let locked = false;
  try {
    lock = LockService.getScriptLock();
    locked = lock.tryLock(8000);
    if (!locked) return crmAbProviderJson_({ ok: false, retryable: true, error: 'lock_busy' });
    const response = formDoPost_(event);
    SpreadsheetApp.flush();
    return response;
  } catch {
    return crmAbProviderJson_({ ok: false, retryable: true, error: 'form_post_unconfirmed' });
  } finally {
    if (locked) lock.releaseLock();
  }
}

function crmAbProviderJson_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}

function crmAbProviderLiteralCell_(value) {
  const text = String(value || '');
  return text.startsWith('=') ? "'" + text : text;
}

function crmAbCreateNativeProviderLead_(event, sheet) {
  assertAdvertisingConsentSchema_(sheet);
  const row = findFirstEmptyLeadRow_(sheet);
  const id = getNextLeadId_(sheet);
  if (typeof id !== 'string' || !CRM_AB_PROVIDER_LEAD_ID_.test(id) || !Number.isInteger(row) || row < 2) return null;
  const rowCount = sheet.getLastRow() - 1;
  const idAlreadyUsed = rowCount > 0 && sheet.getRange(2, 1, rowCount, 1).getDisplayValues()
    .some(([existing]) => existing === id);
  if (idAlreadyUsed || sheet.getRange(row, 1).getDisplayValue()) return null;
  const consentCells = advertisingConsentCells_(undefined);
  if (!Array.isArray(consentCells) || consentCells.length !== 7) return null;

  const values = Array(CRM_AB_PROVIDER_REFERENCE_COLUMN_).fill('');
  values[0] = id;
  values[1] = new Date(event.occurredAt);
  values[2] = crmAbProviderLiteralCell_(event.name);
  values[3] = crmAbProviderLiteralCell_(event.email);
  values[4] = crmAbProviderLiteralCell_(event.phone ? normalizePhone_(event.phone) : '');
  values[5] = 'Sin determinar';
  values[7] = event.provider === 'whatsapp' ? 'WhatsApp' : 'Calendly';
  values[12] = 'Pendiente';
  values.splice(32, 7, ...consentCells);
  values[CRM_AB_PROVIDER_REFERENCE_COLUMN_ - 1] = event.reference;

  sheet.getRange(row, 2).setNumberFormat('dd/MM/yyyy');
  sheet.getRange(row, 5).setNumberFormat('@');
  sheet.getRange(row, 1, 1, values.length).setValues([values]);
  sheet.getRange(row, 27).setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
  if (row > 2) sheet.setRowHeight(row, sheet.getRowHeight(row - 1));
  SpreadsheetApp.flush();
  return id;
}
