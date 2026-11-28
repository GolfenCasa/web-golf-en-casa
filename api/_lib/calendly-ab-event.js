import { Buffer } from 'node:buffer';
import { createHmac } from 'node:crypto';
import { serializeAbAssignment } from '../../src/lib/ab-assignment.js';
import { decodeCalendlyTracking } from '../../src/lib/calendly-attribution.js';
import { normalizeSpanishLeadPhone } from '../../src/lib/lead-phone.js';
import { safeEqualBytes } from './webhook-request.js';

const SIGNATURE_TOLERANCE_MS = 3 * 60 * 1000;
const EVENT_TYPE_URI = /^https:\/\/api\.calendly\.com\/event_types\/[A-Za-z0-9_-]{1,80}$/;
const INVITEE_URI = /^https:\/\/api\.calendly\.com\/scheduled_events\/[A-Za-z0-9-]{1,80}\/invitees\/[A-Za-z0-9-]{1,80}$/;
const PHONE_QUESTIONS = new Set([
  'telefono', 'numero de telefono', 'movil', 'numero de movil',
  'phone', 'phone number', 'mobile', 'mobile number',
]);

export function isCalendlyEventTypeUri(value) {
  return typeof value === 'string' && EVENT_TYPE_URI.test(value);
}

export function hasValidCalendlySignature(header, body, signingKey, now = Date.now()) {
  if (typeof header !== 'string' || !signingKey) return false;

  const parts = header.split(',').map(part => part.trim());
  const timestamps = parts.filter(part => part.startsWith('t='));
  const timestamp = timestamps.length === 1 ? timestamps[0].slice(2) : '';
  if (!/^\d{1,12}$/.test(timestamp)
    || Math.abs(now - Number(timestamp) * 1000) > SIGNATURE_TOLERANCE_MS) return false;

  const expected = createHmac('sha256', signingKey).update(`${timestamp}.`).update(body).digest();
  return parts.some(part => /^v1=[0-9a-f]{64}$/i.test(part)
    && safeEqualBytes(Buffer.from(part.slice(3), 'hex'), expected));
}

function getContactPhone(payload) {
  const answers = Array.isArray(payload.questions_and_answers) ? payload.questions_and_answers : [];
  const phoneAnswers = answers.filter(answer => {
    const label = typeof answer?.question === 'string' ? answer.question : '';
    return PHONE_QUESTIONS.has(label.normalize('NFD').replace(/\p{Diacritic}/gu, '')
      .toLowerCase().trim().replace(/[?*:]+$/, '').trim());
  });

  for (const candidate of [...phoneAnswers.map(answer => answer.answer), payload.text_reminder_number]) {
    if (typeof candidate !== 'string') continue;
    const phone = normalizeSpanishLeadPhone(candidate);
    if (/^\+[1-9]\d{7,14}$/.test(phone)) return phone;
  }

  return '';
}

export function getCalendlyAbContact(event, eventTypeUri) {
  if (typeof event?.event !== 'string') throw new TypeError('Missing Calendly event name');
  if (event.event !== 'invitee.created') return null;

  const { payload } = event;
  const bookingType = payload?.scheduled_event?.event_type;
  if (!isCalendlyEventTypeUri(bookingType)) throw new TypeError('Missing Calendly event type');
  if (bookingType !== eventTypeUri) return null;

  const eventId = payload.uri;
  const previousEventId = payload.old_invitee;
  if (typeof eventId !== 'string' || !INVITEE_URI.test(eventId)
    || (payload.rescheduled === true && !previousEventId)
    || (previousEventId != null && (typeof previousEventId !== 'string'
      || !INVITEE_URI.test(previousEventId) || previousEventId === eventId))) {
    throw new TypeError('Invalid Calendly invitee URI');
  }

  const createdAt = payload.created_at ?? event.created_at;
  const occurredAt = typeof createdAt === 'string' ? Date.parse(createdAt) : NaN;
  if (!Number.isSafeInteger(occurredAt) || occurredAt <= 0) throw new TypeError('Invalid Calendly booking time');

  // Webhook retries can arrive after an assignment that was valid at booking has expired.
  const { assignment } = decodeCalendlyTracking(payload.tracking, occurredAt);
  if (!assignment && !previousEventId) return null;

  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new TypeError('Invalid Calendly invitee email');
  }

  const name = typeof payload.name === 'string' ? payload.name.trim().slice(0, 120) : '';
  return {
    provider: 'calendly',
    eventId,
    ...(previousEventId ? { previousEventId } : {}),
    email,
    phone: getContactPhone(payload),
    name,
    occurredAt,
    ...(assignment ? { abReference: serializeAbAssignment(assignment, occurredAt) } : {}),
  };
}
