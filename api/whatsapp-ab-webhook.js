import { Buffer } from 'node:buffer';
import { createHmac } from 'node:crypto';
import { env } from 'node:process';
import { parseAbAssignment, serializeAbAssignment } from '../src/lib/ab-assignment.js';
import { recordInboundAbContact } from './_lib/inbound-ab-crm.js';
import { readWebhookBody, safeEqualBytes, WebhookRequestError } from './_lib/webhook-request.js';

const PHONE_NUMBER_ID = /^\d{1,24}$/;
const SENDER_PHONE = /^[1-9]\d{7,14}$/;
const MESSAGE_ID = /^wamid\.[A-Za-z0-9+/=_-]{1,256}$/;
const MAX_CLOCK_SKEW = 5 * 60 * 1000;

function respond(text, status) {
  return new Response(text, { status, headers: { 'Cache-Control': 'no-store' } });
}

export function verifyWhatsAppWebhook(request, verifyToken) {
  if (!verifyToken) return respond('Webhook unavailable', 503);

  const params = new URL(request.url).searchParams;
  const mode = params.getAll('hub.mode');
  const token = params.getAll('hub.verify_token');
  const challenge = params.getAll('hub.challenge');
  if (mode.length !== 1 || mode[0] !== 'subscribe' || token.length !== 1
    || challenge.length !== 1 || !challenge[0] || challenge[0].length > 1024) {
    return respond('Malformed verification request', 400);
  }
  if (!safeEqualBytes(Buffer.from(token[0]), Buffer.from(verifyToken))) {
    return respond('Forbidden', 403);
  }

  return respond(challenge[0], 200);
}

function measuredReference(text, occurredAt) {
  if (typeof text !== 'string') return null;
  const referenceLines = text.split(/\r\n?|\n/)
    .filter((line) => /^Referencia A\/B[ \t]*:/i.test(line.trim()));
  if (referenceLines.length !== 1) return null;

  const match = referenceLines[0].trim().match(/^Referencia A\/B[ \t]*:[ \t]*(\S+)$/i);
  if (!match) return null;
  return serializeAbAssignment(parseAbAssignment(match[1], occurredAt), occurredAt);
}

function inboundTextContacts(payload, phoneNumberIds, now) {
  const records = [];
  if (payload?.object !== 'whatsapp_business_account' || !Array.isArray(payload.entry)) return records;

  for (const account of payload.entry) {
    if (!Array.isArray(account?.changes)) continue;
    for (const change of account.changes) {
      const value = change?.value;
      if (change?.field !== 'messages' || value?.messaging_product !== 'whatsapp'
        || !phoneNumberIds.has(value.metadata?.phone_number_id) || !Array.isArray(value.messages)) continue;

      for (const message of value.messages) {
        if (message?.type !== 'text' || typeof message.id !== 'string' || !MESSAGE_ID.test(message.id)
          || typeof message.from !== 'string' || !SENDER_PHONE.test(message.from)
          || typeof message.timestamp !== 'string' || !/^\d{1,13}$/.test(message.timestamp)) continue;

        const occurredAt = Number(message.timestamp) * 1000;
        if (!Number.isSafeInteger(occurredAt) || occurredAt === 0 || occurredAt > now + MAX_CLOCK_SKEW) continue;
        const abReference = measuredReference(message.text?.body, occurredAt);
        if (!abReference) continue;

        const profile = Array.isArray(value.contacts)
          ? value.contacts.find((contact) => contact?.wa_id === message.from)?.profile
          : undefined;
        records.push({
          provider: 'whatsapp',
          eventId: message.id,
          phone: `+${message.from}`,
          name: typeof profile?.name === 'string' ? profile.name.trim().slice(0, 120) : '',
          occurredAt,
          abReference,
        });
      }
    }
  }
  return records;
}

export async function handleWhatsAppWebhook(request, {
  appSecret,
  allowedPhoneNumberIds,
  record = recordInboundAbContact,
  now = Date.now(),
}) {
  const configuredIds = (allowedPhoneNumberIds || '').split(',').map((id) => id.trim()).filter(Boolean);
  if (!appSecret || configuredIds.length === 0 || configuredIds.some((id) => !PHONE_NUMBER_ID.test(id))) {
    return respond('Webhook unavailable', 503);
  }

  const signature = request.headers.get('x-hub-signature-256')?.match(/^sha256=([0-9a-f]{64})$/i);
  if (!signature) return respond('Forbidden', 403);

  let body;
  try {
    body = await readWebhookBody(request);
  } catch (error) {
    const status = error instanceof WebhookRequestError ? error.status : 400;
    return respond(status === 413 ? 'Payload too large' : 'Invalid payload', status);
  }

  const expected = createHmac('sha256', appSecret).update(body).digest();
  if (!safeEqualBytes(Buffer.from(signature[1], 'hex'), expected)) return respond('Forbidden', 403);

  let payload;
  try {
    payload = JSON.parse(body.toString('utf8'));
  } catch {
    return respond('Invalid payload', 400);
  }

  const contacts = inboundTextContacts(payload, new Set(configuredIds), now);
  try {
    for (const contact of contacts) await record(contact);
  } catch {
    // Meta retries the signed batch. The CRM receiver deduplicates by message ID.
    console.error('WhatsApp A/B webhook could not write to CRM');
    return respond('CRM unavailable', 503);
  }
  return respond('OK', 200);
}

export function GET(request) {
  return verifyWhatsAppWebhook(request, env.WHATSAPP_WEBHOOK_VERIFY_TOKEN);
}

export async function POST(request) {
  return handleWhatsAppWebhook(request, {
    appSecret: env.WHATSAPP_APP_SECRET,
    allowedPhoneNumberIds: env.WHATSAPP_PHONE_NUMBER_IDS,
  });
}
