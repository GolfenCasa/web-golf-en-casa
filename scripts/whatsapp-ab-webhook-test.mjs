import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import test from 'node:test';
import { handleWhatsAppWebhook, verifyWhatsAppWebhook } from '../api/whatsapp-ab-webhook.js';
import { readWebhookBody } from '../api/_lib/webhook-request.js';
import { AB_ASSIGNMENT_TTL } from '../src/lib/ab-assignment.js';

const endpoint = 'https://example.invalid/api/whatsapp-ab-webhook';
const appSecret = 'meta-test-app-secret';
const phoneId = '106540352242922';
const otherPhoneId = '106540352242923';
const now = Date.UTC(2026, 10, 28, 12);
const sender = '16505550123';
const uuid = '123e4567-e89b-42d3-a456-426614174000';
const referenceAt = (time) => `AGAB1:landing_2:${time}:${uuid}`;
const reference = referenceAt(now - 5_000);

function incomingMessage(overrides = {}) {
  return {
    from: sender,
    id: 'wamid.message1',
    timestamp: String(now / 1000),
    type: 'text',
    text: { body: `Bienvenido, tengo una consulta\n---\nPágina: /instalacion-simuladores-golf\nReferencia A/B: ${reference}` },
    ...overrides,
  };
}

function change(messages, { phoneNumberId = phoneId, field = 'messages' } = {}) {
  return {
    field,
    value: {
      messaging_product: 'whatsapp',
      metadata: { phone_number_id: phoneNumberId },
      contacts: [
        { wa_id: '16505550124', profile: { name: 'Persona que no corresponde' } },
        { wa_id: sender, profile: { name: '  Persona de prueba  ' } },
      ],
      messages,
    },
  };
}

function envelope(...changes) {
  return { object: 'whatsapp_business_account', entry: [{ id: '102290129340398', changes }] };
}

function sign(body) {
  return `sha256=${createHmac('sha256', appSecret).update(body).digest('hex')}`;
}

function delivery(body, signature = sign(body), extraHeaders = {}) {
  return new Request(endpoint, {
    method: 'POST',
    body,
    headers: { 'Content-Type': 'application/json', 'X-Hub-Signature-256': signature, ...extraHeaders },
  });
}

function fixture(overrides = {}) {
  const records = [];
  return {
    records,
    run: (request) => handleWhatsAppWebhook(request, {
      appSecret,
      allowedPhoneNumberIds: `${phoneId}, 111`,
      now,
      record: async (record) => { records.push(record); },
      ...overrides,
    }),
  };
}

test('Meta verification returns the raw challenge for the configured token', async () => {
  const params = new URLSearchParams({ 'hub.mode': 'subscribe', 'hub.verify_token': 'verify-local', 'hub.challenge': '000123' });
  const request = (suffix = '') => new Request(`${endpoint}?${params}${suffix}`);
  const response = verifyWhatsAppWebhook(request(), 'verify-local');
  assert.equal(response.status, 200);
  assert.equal(await response.text(), '000123');
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(verifyWhatsAppWebhook(request(), 'invalid').status, 403);
  assert.equal(verifyWhatsAppWebhook(request('&hub.verify_token=duplicate'), 'verify-local').status, 400);
  assert.equal(verifyWhatsAppWebhook(request(), '').status, 503);
});

test('the signed raw body supplies the allowed inbound text recipient and measured variant', async () => {
  const { run, records } = fixture();
  const body = JSON.stringify(envelope(change([incomingMessage()])), null, 2) + '\n';
  const response = await run(delivery(body));
  assert.equal(response.status, 200);
  assert.deepEqual(records, [{ provider: 'whatsapp', eventId: 'wamid.message1', phone: `+${sender}`,
    name: 'Persona de prueba', occurredAt: now, abReference: reference }]);
  assert.equal((await run(delivery(body.trim(), sign(body)))).status, 403);
  assert.equal((await run(delivery(body, ''))).status, 403);
  assert.equal(records.length, 1);
});

test('an unrelated number/account, statuses, echoes, and unsupported or ambiguous messages do not enter the CRM', async () => {
  const { run, records } = fixture();
  const body = JSON.stringify(envelope(
    change([incomingMessage()], { phoneNumberId: otherPhoneId }),
    change([incomingMessage()], { field: 'smb_message_echoes' }),
    change(undefined),
    change([
      incomingMessage({ type: 'image' }),
      incomingMessage({ from: undefined, from_user_id: 'ES.123456789' }),
      incomingMessage({ text: { body: `Una cadena aislada ${reference}` } }),
      incomingMessage({ text: { body: `Referencia A/B: ${reference}\nReferencia A/B: distinto` } }),
      incomingMessage({ text: { body: `Referencia A/B: ${referenceAt(now - AB_ASSIGNMENT_TTL)}` } }),
      incomingMessage({ timestamp: String(now / 1000 + 24 * 60 * 60) }),
    ]),
  ));
  assert.equal((await run(delivery(body))).status, 200);
  assert.equal((await run(delivery(JSON.stringify({ ...JSON.parse(body), object: 'page' })))).status, 200);
  assert.deepEqual(records, []);
});

test('malformed signed payloads, oversize bodies and missing config fail before CRM', async () => {
  const { run, records } = fixture();
  assert.equal((await run(delivery('{no json'))).status, 400);
  assert.equal((await run(delivery('{}', sign('{}'), { 'Content-Length': String(4 * 1024 * 1024) }))).status, 413);
  assert.equal((await fixture({ allowedPhoneNumberIds: 'not-configured' }).run(delivery('{}'))).status, 503);
  assert.deepEqual(records, []);
});

test('the raw body limit also applies to a stream without a Content-Length header', async () => {
  let sent = false;
  const stream = new ReadableStream({
    pull(controller) {
      if (sent) return controller.close();
      controller.enqueue(new Uint8Array([1, 2, 3, 4]));
      sent = true;
    },
  });
  const request = new Request(endpoint, { method: 'POST', body: stream, duplex: 'half' });
  assert.equal(request.headers.has('content-length'), false);
  await assert.rejects(readWebhookBody(request, 3), { status: 413 });
});

test('a failed CRM batch is retried with the same provider message IDs', async (t) => {
  const attempts = [];
  let fail = true;
  t.mock.method(console, 'error', () => {});
  const { run } = fixture({ record: async ({ eventId }) => {
    attempts.push(eventId);
    if (eventId === 'wamid.message2' && fail) throw new Error('local fake CRM failure');
    return { outcome: 'duplicate' };
  } });
  const body = JSON.stringify(envelope(change([incomingMessage(), incomingMessage({ id: 'wamid.message2' })])));
  assert.equal((await run(delivery(body))).status, 503);
  fail = false;
  assert.equal((await run(delivery(body))).status, 200);
  assert.deepEqual(attempts, ['wamid.message1', 'wamid.message2', 'wamid.message1', 'wamid.message2']);
});
