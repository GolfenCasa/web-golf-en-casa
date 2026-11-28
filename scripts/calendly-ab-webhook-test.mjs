import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { env } from 'node:process';
import test from 'node:test';
import { getCalendlyAbContact, hasValidCalendlySignature } from '../api/_lib/calendly-ab-event.js';
import { POST } from '../api/calendly-ab-webhook.js';
import { AB_ASSIGNMENT_TTL, AB_EXPERIMENT_NAME, serializeAbAssignment } from '../src/lib/ab-assignment.js';

const SIGNING_KEY = 'calendly-signing-key-test-only';
const EVENT_TYPE_URI = 'https://api.calendly.com/event_types/test-30min';
const EVENT_URI = 'https://api.calendly.com/scheduled_events/test-event/invitees/test-invitee';
const OLD_URI = 'https://api.calendly.com/scheduled_events/test-old-event/invitees/test-old-invitee';
const AT = Date.parse('2026-11-29T11:00:00.123456Z');
const ASSIGNMENT = {
  experimentName: AB_EXPERIMENT_NAME,
  variant: 'landing_2',
  assignedAt: AT - 60_000,
  assignmentId: '36f501d6-89c3-4b1e-9887-06c704f41c60',
};
const REFERENCE = serializeAbAssignment(ASSIGNMENT, AT);

function signatureFor(body, at = AT) {
  const seconds = Math.floor(at / 1000);
  const hmac = createHmac('sha256', SIGNING_KEY).update(`${seconds}.`).update(body).digest('hex');
  return `t=${seconds},v1=${hmac}`;
}

function booking(payload = {}) {
  return {
    event: 'invitee.created',
    created_at: '2026-11-29T11:00:00.983456Z',
    payload: {
      created_at: '2026-11-29T11:00:00.123456Z',
      uri: EVENT_URI,
      scheduled_event: { event_type: EVENT_TYPE_URI },
      name: 'Contacto de prueba',
      email: ' TEST@example.test ',
      old_invitee: null,
      text_reminder_number: null,
      tracking: { utm_content: `campaña|${REFERENCE}`, utm_source: 'google' },
      ...payload,
    },
  };
}

test('verifies Calendly signature against exact raw bytes and rejects stale or future signatures', () => {
  const raw = Buffer.from(' { "name": "José" }\n');
  const header = signatureFor(raw);
  assert.equal(hasValidCalendlySignature(header, raw, SIGNING_KEY, AT), true);
  assert.equal(hasValidCalendlySignature(header, Buffer.from(raw.toString().trim()), SIGNING_KEY, AT), false);
  assert.equal(hasValidCalendlySignature(header, raw, 'wrong', AT), false);
  assert.equal(hasValidCalendlySignature(header, raw, SIGNING_KEY, AT + 181_000), false);
  assert.equal(hasValidCalendlySignature(header, raw, SIGNING_KEY, AT - 181_000), false);
  assert.equal(hasValidCalendlySignature(header + ',t=1', raw, SIGNING_KEY, AT), false);
  assert.equal(hasValidCalendlySignature('t=1,v1=wrong', raw, SIGNING_KEY, AT), false);
});

test('passes a unique Calendly invitee, measured variant and the original booking time to CRM', () => {
  const event = booking({
    questions_and_answers: [{ question: 'Número de teléfono', answer: '612 345 678' }],
    text_reminder_number: '+34699999999',
  });

  assert.deepEqual(getCalendlyAbContact(event, EVENT_TYPE_URI), {
    provider: 'calendly',
    eventId: EVENT_URI,
    name: 'Contacto de prueba',
    email: 'test@example.test',
    phone: '+34612345678',
    occurredAt: AT,
    abReference: REFERENCE,
  });
});

test('leaves cancellations, other event types and unassigned or expired bookings out of intake', () => {
  const cancellation = { ...booking(), event: 'invitee.canceled' };
  const other = booking({ scheduled_event: { event_type: 'https://api.calendly.com/event_types/other' } });
  const unassigned = booking({ tracking: { utm_content: 'control' } });
  const expired = booking({
    tracking: { utm_content: REFERENCE },
    created_at: new Date(ASSIGNMENT.assignedAt + AB_ASSIGNMENT_TTL).toISOString(),
  });
  for (const event of [cancellation, other, unassigned, expired]) {
    assert.equal(getCalendlyAbContact(event, EVENT_TYPE_URI), null);
  }
});

test('passes the original invitee to merge a reschedule after Calendly dropped its tracking fields', () => {
  const event = booking({ old_invitee: OLD_URI, tracking: null });
  const contact = getCalendlyAbContact(event, EVENT_TYPE_URI);
  assert.equal(contact.previousEventId, OLD_URI);
  assert.equal(contact.eventId, EVENT_URI);
  assert.equal(contact.abReference, undefined);
});

test('rejects invalid or self-referential invitee URIs', () => {
  const external = booking({ uri: 'https://calendly.com.example.test/scheduled_events/fake/invitees/fake' });
  assert.throws(() => getCalendlyAbContact(external, EVENT_TYPE_URI), /Invalid Calendly invitee URI/);
  assert.throws(() => getCalendlyAbContact(booking({ old_invitee: EVENT_URI }), EVENT_TYPE_URI), /Invalid Calendly invitee URI/);
  assert.throws(() => getCalendlyAbContact(booking({ rescheduled: true }), EVENT_TYPE_URI), /Invalid Calendly invitee URI/);
});

test('Calendly endpoint forwards only signed bookings and waits for a confirmed CRM outcome', async t => {
  const crmUrl = 'https://crm.example.test/provider';
  const providerSecret = 'crm-provider-secret-test-only';
  const config = {
    CALENDLY_WEBHOOK_SIGNING_KEY: SIGNING_KEY,
    CALENDLY_AB_EVENT_TYPE_URI: EVENT_TYPE_URI,
    CRM_WEBHOOK_URL: crmUrl,
    CRM_WEBHOOK_SECRET: providerSecret,
  };
  Object.assign(env, config);
  t.after(() => Object.keys(config).forEach(key => { delete env[key]; }));

  const now = Date.now();
  const occurredAt = new Date(now - 3000).toISOString();
  const ref = serializeAbAssignment({ ...ASSIGNMENT, assignedAt: now - 60_000 }, now);
  const raw = ` ${JSON.stringify(booking({ created_at: occurredAt, tracking: { utm_content: ref } }))}\n`;
  const request = signature => new Request('https://aquigolf.es/api/calendly-ab-webhook', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'calendly-webhook-signature': signature },
    body: raw,
  });
  let acknowledge = true;
  const crm = t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, crmUrl);
    assert.equal(options.method, 'POST');
    assert.deepEqual(JSON.parse(options.body), {
      operation: 'ab_provider_upsert_v1',
      providerSecret,
      provider: 'calendly',
      eventId: EVENT_URI,
      occurredAt,
      abReference: ref,
      email: 'test@example.test',
      name: 'Contacto de prueba',
    });
    return Response.json(acknowledge ? { ok: true, outcome: 'updated' } : { ok: false });
  });

  assert.equal((await POST(request(signatureFor(raw.trim(), now)))).status, 401);
  assert.equal(crm.mock.callCount(), 0);
  const accepted = await POST(request(signatureFor(raw, now)));
  assert.equal(accepted.status, 200);
  assert.deepEqual(await accepted.json(), { ok: true, outcome: 'updated' });
  acknowledge = false;
  t.mock.method(console, 'error', () => {});
  assert.equal((await POST(request(signatureFor(raw, now)))).status, 502);
  assert.equal(crm.mock.callCount(), 2);
});
