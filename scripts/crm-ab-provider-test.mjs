import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { runInNewContext } from "node:vm";

const script = await readFile(new URL("../apps-script/crm-ab-provider.gs", import.meta.url), "utf8");
const entry = await readFile(new URL("../apps-script/crm-ab-provider-entry.gs", import.meta.url), "utf8");
const secret = "crm-webhook-test-only";
const now = Date.now();
const first = `AGAB1:control:${now - 20000}:fca8f1d5-450e-4be2-8dea-b4c85a44fcb4`;
const second = `AGAB1:landing_2:${now - 10000}:36f501d6-89c3-4b1e-9887-06c704f41c60`;
const crmHeader = Array(41).fill("");
for (const [index, value] of [[0, "ID Lead"], [3, "Email"], [4, "Teléfono"], [7, "Canal entrada"], [26, "Notas"], [39, "ID de anuncio Meta"], [40, "Referencia A/B webhooks"]]) {
  crmHeader[index] = value;
}

function lead(id, { email = "", phone = "", channel = "Formulario", notes = "", metaId = "", reference = "" } = {}) {
  const row = Array(41).fill("");
  for (const [index, value] of [[0, id], [3, email], [4, phone], [7, channel], [26, notes], [39, metaId], [40, reference]]) row[index] = value;
  return row;
}

function sheet(rows = []) {
  let hidden = false;
  const formatting = [];
  return {
    rows,
    formatting,
    getLastRow: () => rows.length,
    getMaxColumns: () => 41,
    getRowHeight: () => 24,
    setRowHeight(row, height) { formatting.push(["height", row, height]); },
    isSheetHidden: () => hidden,
    hideSheet() { hidden = true; },
    appendRow(row) { rows.push([...row]); },
    getRange(row, column, rowCount = 1, columnCount = 1) {
      const read = (r, c) => String(rows[r - 1]?.[c - 1] ?? "");
      const write = (r, c, value) => {
        rows[r - 1] ??= [];
        rows[r - 1][c - 1] = value;
      };
      return {
        getDisplayValue: () => read(row, column),
        getDisplayValues: () => Array.from({ length: rowCount }, (_, r) => (
          Array.from({ length: columnCount }, (_, c) => read(row + r, column + c))
        )),
        setValue: (value) => write(row, column, value),
        setValues: (values) => values.forEach((valuesRow, r) => valuesRow.forEach((value, c) => write(row + r, column + c, value))),
        setNumberFormat: (format) => formatting.push(["number", row, column, format]),
        setWrapStrategy: (strategy) => formatting.push(["wrap", row, column, strategy]),
      };
    },
  };
}

function event(overrides = {}) {
  return {
    operation: "ab_provider_upsert_v1",
    providerSecret: secret,
    provider: "whatsapp",
    eventId: "wamid.test-01",
    phone: "34612345678",
    occurredAt: new Date(now - 1000).toISOString(),
    abReference: first,
    ...overrides,
  };
}

function fixture(rows = [], { lockBusy = false, nextLeadId } = {}) {
  const crm = sheet([crmHeader, ...rows]);
  const sheets = new Map([["CRM Leads", crm]]);
  const formRequests = [];
  let locked = false;
  let attempts = 0;
  const spreadsheet = {
    getSheetByName: (name) => sheets.get(name),
    insertSheet(name) {
      assert.equal(locked, true);
      const created = sheet();
      sheets.set(name, created);
      return created;
    },
  };
  const { handler, post } = runInNewContext(`${script}\n${entry}\n({ handler: handleCrmAbProviderUpsert_, post: doPost })`, {
    LockService: { getScriptLock: () => ({
      tryLock() {
        attempts++;
        assert.equal(locked, false);
        locked = !lockBusy;
        return locked;
      },
      releaseLock() { assert.equal(locked, true); locked = false; },
    }) },
    SpreadsheetApp: {
      getActiveSpreadsheet: () => spreadsheet,
      flush: () => assert.equal(locked, true),
      WrapStrategy: { CLIP: "CLIP" },
    },
    PropertiesService: { getScriptProperties: () => ({ getProperty(key) {
      assert.equal(key, "CRM_WEBHOOK_SECRET");
      return secret;
    } }) },
    ContentService: {
      MimeType: { JSON: "JSON" },
      createTextOutput: (payload) => ({ setMimeType() { return JSON.parse(payload); } }),
    },
    formDoPost_(request) {
      let payload;
      try { payload = JSON.parse(request.postData.contents); } catch { /* Mimic legacy parse rejection. */ }
      if (payload?.secret !== secret) {
        assert.equal(locked, false);
        return { ok: false, error: payload ? "Unauthorized" : "Invalid JSON" };
      }
      assert.equal(locked, true);
      formRequests.push(request);
      return { ok: true, source: "form" };
    },
    assertAdvertisingConsentSchema_(target) { assert.equal(target, crm); assert.equal(locked, true); },
    findFirstEmptyLeadRow_(target) { assert.equal(locked, true); return target.getLastRow() + 1; },
    getNextLeadId_(target) {
      assert.equal(locked, true);
      return nextLeadId ?? `GEC-${String(target.getLastRow()).padStart(4, "0")}`;
    },
    normalizePhone_: (phone) => phone.replace(/^\+/, ""),
    advertisingConsentCells_(consent) { assert.equal(consent, undefined); return [false, "", "", "", "", "", ""]; },
  });
  return {
    crm,
    formRequests,
    lockAttempts: () => attempts,
    ledger: () => sheets.get("_Eventos A-B"),
    ingest: (payload, createLead) => JSON.parse(JSON.stringify(handler(payload, {
      spreadsheet, expectedSecret: secret, createLead,
    }))),
    post: (payload) => post({ postData: { contents: typeof payload === "string" ? payload : JSON.stringify(payload) } }),
  };
}

test("authenticates the provider operation before changing spreadsheet state", () => {
  const f = fixture([lead("GEC-0001", { phone: "612 345 678" })]);
  assert.equal(f.ingest(event({ operation: "legacy" })), null);
  assert.deepEqual(f.ingest(event({ providerSecret: "wrong" })), { ok: false, retryable: false, error: "forbidden" });
  assert.deepEqual(f.ingest(event({ secret })), { ok: false, retryable: false, error: "forbidden" });
  assert.equal(f.ledger(), undefined);
  const busy = fixture([], { lockBusy: true });
  assert.deepEqual(busy.ingest(event()), { ok: false, retryable: true, error: "lock_busy" });
  assert.equal(busy.ledger(), undefined);
});

test("uses the same existing CRM row across channels and preserves its first assignment", () => {
  const f = fixture([lead("GEC-0001", { email: "person@example.test", phone: "612 345 678", notes: "Contact history", metaId: "meta-id-test" })]);
  assert.deepEqual(f.ingest(event()), { ok: true, outcome: "updated" });
  assert.deepEqual(f.ingest(event()), { ok: true, outcome: "duplicate" });
  assert.deepEqual(f.ingest(event({ provider: "calendly", eventId: "invitee-02", phone: undefined, email: " PERSON@EXAMPLE.TEST ", abReference: second })),
    { ok: true, outcome: "unchanged" });
  assert.equal(f.crm.rows.length, 2);
  assert.equal(f.crm.rows[1][26], "Contact history");
  assert.equal(f.crm.rows[1][39], "meta-id-test");
  assert.equal(f.crm.rows[1][40], first);
  assert.equal(f.ledger().isSheetHidden(), true);
  assert.deepEqual(f.ledger().rows.slice(1).map((row) => row.slice(0, 3)), [
    ["whatsapp", "wamid.test-01", "GEC-0001"], ["calendly", "invitee-02", "GEC-0001"],
  ]);
  assert.doesNotMatch(JSON.stringify(f.ledger().rows), /person@example|612345678|AGAB1/);
});

test("preserves a form assignment already recorded in canonical CRM notes", () => {
  const notes = `Empresa / estudio: Estudio de prueba | Mensaje: Medidas del espacio: 3 × 4 × 5 | Referencia A/B: ${first} | Consulta`;
  const f = fixture([lead("GEC-0001", { phone: "+34 612 345 678", notes })]);
  assert.deepEqual(f.ingest(event({ abReference: second })), { ok: true, outcome: "unchanged" });
  assert.equal(f.crm.rows[1][40], "");
  assert.match(f.crm.rows[1][26], /AGAB1:control/);
});

test("flags competing or duplicate identities without choosing a CRM lead", () => {
  const f = fixture([
    lead("GEC-0001", { email: "person@example.test", phone: "+34 612 345 677" }),
    lead("GEC-0002", { phone: "0034 612 345 678" }),
    lead("GEC-0003", { email: "shared@example.test" }),
    lead("GEC-0004", { email: "shared@example.test" }),
  ]);
  assert.deepEqual(f.ingest(event({ email: "person@example.test" })), { ok: true, outcome: "conflict" });
  assert.deepEqual(f.ingest(event({ email: "shared@example.test", phone: undefined })), { ok: true, outcome: "conflict" });
  assert.equal(f.ledger().rows.length, 1);
  assert.equal(f.crm.rows.filter((row) => row[40] === first).length, 0);
});

test("reschedules reconcile through the previous provider ID without creating a duplicate", () => {
  const f = fixture([lead("GEC-0001", { email: "original@example.test", channel: "Calendly" })]);
  assert.deepEqual(f.ingest(event({ provider: "calendly", eventId: "invitee-original", email: "original@example.test", phone: undefined })),
    { ok: true, outcome: "updated" });
  const rescheduled = event({ provider: "calendly", eventId: "invitee-moved", previousEventId: "invitee-original", email: "changed@example.test", phone: undefined, abReference: undefined });
  assert.deepEqual(f.ingest(rescheduled), { ok: true, outcome: "unchanged" });
  assert.equal(f.crm.rows[1][3], "original@example.test");
  assert.equal(f.crm.rows[1][40], first);
  assert.deepEqual(f.ingest({ ...rescheduled, eventId: "invitee-other", previousEventId: "unknown", abReference: second }, () => assert.fail("Unknown reschedule must not create")),
    { ok: true, outcome: "unmatched" });
});

test("does not create by default and guards opt-in native creation", () => {
  const f = fixture();
  const create = (e, crm) => {
    crm.appendRow(lead("GEC-0001", { phone: e.phone, channel: "WhatsApp" }));
    return "GEC-0001";
  };
  assert.deepEqual(f.ingest(event()), { ok: true, outcome: "unmatched" });
  assert.deepEqual(f.ingest(event({ abReference: "invalid" }), create), { ok: true, outcome: "unmatched" });
  assert.deepEqual(f.ingest(event({ phone: undefined }), create), { ok: true, outcome: "unmatched" });
  assert.deepEqual(f.ingest(event(), create), { ok: true, outcome: "created" });
  assert.deepEqual(f.ingest(event(), create), { ok: true, outcome: "duplicate" });
  assert.equal(f.crm.rows.length, 2);
  assert.equal(f.crm.rows[1][40], first);
});

test("retries safely after contact write succeeds but event ledger write fails", () => {
  const f = fixture([lead("GEC-0001", { phone: "612 345 678" })]);
  assert.deepEqual(f.ingest(event({ phone: undefined })), { ok: true, outcome: "unmatched" });
  const ledger = f.ledger();
  const append = ledger.appendRow;
  ledger.appendRow = () => { throw Error("temporary write failure"); };
  assert.deepEqual(f.ingest(event()), { ok: false, retryable: true, error: "provider_upsert_unconfirmed" });
  assert.equal(f.crm.rows[1][40], first);
  ledger.appendRow = append;
  assert.deepEqual(f.ingest(event()), { ok: true, outcome: "unchanged" });
  assert.deepEqual(f.ingest(event()), { ok: true, outcome: "duplicate" });
  assert.equal(f.crm.rows.length, 2);
});

test("native entry writes one correctly positioned CRM row and routes ordinary forms unchanged under the same lock", () => {
  const f = fixture([lead("GEC-0001", { phone: "+34612345655", metaId: "previous-meta-id" })]);
  const incoming = event({ name: "=sheets-formula", email: "person@example.test" });
  assert.deepEqual(f.post(incoming), { ok: true, outcome: "created" });
  assert.deepEqual(f.post(incoming), { ok: true, outcome: "duplicate" });
  assert.equal(f.formRequests.length, 0);
  const date = new Date(incoming.occurredAt);
  const row = f.crm.rows[2];
  assert.equal(row.length, 41);
  assert.equal(row[0], "GEC-0002");
  assert.equal(row[1].getTime(), date.getTime());
  assert.equal(row[2], "'=sheets-formula");
  assert.equal(row[3], "person@example.test");
  assert.equal(row[4], "34612345678");
  assert.equal(row[5], "Sin determinar");
  assert.equal(row[7], "WhatsApp");
  assert.equal(row[12], "Pendiente");
  assert.deepEqual(row.slice(32, 39), [false, "", "", "", "", "", ""]);
  assert.equal(row[39], "");
  assert.equal(f.crm.rows[1][39], "previous-meta-id");
  assert.equal(row[40], first);
  assert.deepEqual(f.crm.formatting, [["number", 3, 2, "dd/MM/yyyy"], ["number", 3, 5, "@"], ["wrap", 3, 27, "CLIP"], ["height", 3, 24]]);
  const ordinary = { secret, email: "person@example.test", phone: "34612345678" };
  assert.equal(f.post(ordinary).source, "form");
  assert.equal(f.post(ordinary).source, "form");
  assert.deepEqual(f.formRequests.map(({ postData }) => JSON.parse(postData.contents)), [ordinary, ordinary]);
});

test("native entry stops before writing when the CRM allocator returns an occupied ID", () => {
  const f = fixture([lead("GEC-0001", { phone: "+34612345655" })], { nextLeadId: "GEC-0001" });
  assert.deepEqual(f.post(event()), { ok: false, retryable: true, error: "crm_create_unconfirmed" });
  assert.equal(f.crm.rows.length, 2);
  assert.equal(f.ledger().rows.length, 1);
});

test("legacy parse and authentication failures bypass the shared write lock", () => {
  const f = fixture([], { lockBusy: true });
  assert.deepEqual(f.post({ secret: "wrong" }), { ok: false, error: "Unauthorized" });
  assert.deepEqual(f.post("broken JSON"), { ok: false, error: "Invalid JSON" });
  assert.equal(f.lockAttempts(), 0);
  assert.deepEqual(f.post({ secret }), { ok: false, retryable: true, error: "lock_busy" });
  assert.equal(f.lockAttempts(), 1);
});
