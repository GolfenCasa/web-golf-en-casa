import assert from 'node:assert/strict';
import { env } from 'node:process';
import test from 'node:test';
import { recordInboundAbContact } from '../api/_lib/inbound-ab-crm.js';

const booking = 'https://api.calendly.com/scheduled_events/event/invitees/new';
const previousBooking = 'https://api.calendly.com/scheduled_events/event/invitees/old';
const occurredAt = Date.now() - 5000;
const reference = `AGAB1:control:${occurredAt - 1000}:88caf67d-05b0-45fc-8aea-8db6e8449479`;

function mockReceiver(t, onSend) {
  const saved = { url: env.CRM_WEBHOOK_URL, secret: env.CRM_WEBHOOK_SECRET, fetch: globalThis.fetch };
  env.CRM_WEBHOOK_URL = 'https://script.google.com/macros/s/example/exec';
  env.CRM_WEBHOOK_SECRET = 'test-only';
  globalThis.fetch = async (url, options) => {
    assert.equal(url, env.CRM_WEBHOOK_URL);
    assert.equal(options.method, 'POST');
    return onSend(JSON.parse(options.body));
  };
  t.after(() => {
    if (saved.url === undefined) delete env.CRM_WEBHOOK_URL;
    else env.CRM_WEBHOOK_URL = saved.url;
    if (saved.secret === undefined) delete env.CRM_WEBHOOK_SECRET;
    else env.CRM_WEBHOOK_SECRET = saved.secret;
    globalThis.fetch = saved.fetch;
  });
}

test('uses provider authentication that the legacy form receiver cannot accept', async (t) => {
  mockReceiver(t, (body) => {
    assert.deepEqual(body, {
      operation: 'ab_provider_upsert_v1', providerSecret: 'test-only',
      provider: 'whatsapp', eventId: 'wamid.test', occurredAt: new Date(occurredAt).toISOString(),
      abReference: reference, phone: '+34600000000', name: 'Contacto de prueba',
    });
    return Response.json({ ok: true, outcome: 'updated' });
  });
  const result = await recordInboundAbContact({
    provider: 'whatsapp', eventId: 'wamid.test', occurredAt, abReference: reference,
    phone: '+34600000000', name: '  Contacto\nde prueba ', rawMessage: 'excluded',
  });
  assert.deepEqual(result, { outcome: 'updated' });
});

test('requires an explicit acknowledgement and propagates a legacy rejection for retry', async (t) => {
  mockReceiver(t, (body) => {
    assert.equal(body.previousEventId, previousBooking);
    assert.equal(body.abReference, undefined);
    return Response.json({ ok: false, error: 'Unauthorized' });
  });
  await assert.rejects(recordInboundAbContact({
    provider: 'calendly', eventId: booking, previousEventId: previousBooking, occurredAt,
  }), /did not acknowledge/);
});

test('unassigned or malformed events never call the CRM', async (t) => {
  mockReceiver(t, () => assert.fail('Unexpected CRM call'));
  assert.deepEqual(await recordInboundAbContact({ provider: 'calendly', eventId: booking, occurredAt }),
    { outcome: 'unmatched' });
  assert.deepEqual(await recordInboundAbContact({
    provider: 'calendly', eventId: booking, occurredAt, abReference: reference, phone: '=untrusted',
  }), { outcome: 'unmatched' });
});
