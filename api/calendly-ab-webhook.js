import { env } from 'node:process';
import { getCalendlyAbContact, hasValidCalendlySignature, isCalendlyEventTypeUri } from './_lib/calendly-ab-event.js';
import { recordInboundAbContact } from './_lib/inbound-ab-crm.js';
import { readWebhookBody, WebhookRequestError } from './_lib/webhook-request.js';

export async function POST(request) {
  const signingKey = env.CALENDLY_WEBHOOK_SIGNING_KEY;
  const eventTypeUri = env.CALENDLY_AB_EVENT_TYPE_URI?.trim();
  if (!signingKey || !isCalendlyEventTypeUri(eventTypeUri)) {
    return Response.json({ ok: false, error: 'Calendly webhook unavailable' }, { status: 503 });
  }

  const signature = request.headers.get('calendly-webhook-signature');
  if (!signature) {
    return Response.json({ ok: false, error: 'Invalid Calendly signature' }, { status: 401 });
  }

  let body;
  try {
    body = await readWebhookBody(request);
  } catch (error) {
    const status = error instanceof WebhookRequestError ? error.status : 400;
    return Response.json({ ok: false, error: 'Invalid Calendly request body' }, { status });
  }

  if (!hasValidCalendlySignature(signature, body, signingKey)) {
    return Response.json({ ok: false, error: 'Invalid Calendly signature' }, { status: 401 });
  }

  let contact;
  try {
    contact = getCalendlyAbContact(JSON.parse(body.toString('utf8')), eventTypeUri);
  } catch {
    return Response.json({ ok: false, error: 'Invalid Calendly event' }, { status: 400 });
  }
  if (!contact) return Response.json({ ok: true, outcome: 'ignored' });

  try {
    const { outcome } = await recordInboundAbContact(contact);
    return Response.json({ ok: true, outcome });
  } catch {
    console.error('Calendly contact could not be confirmed by CRM');
    return Response.json({ ok: false, error: 'CRM confirmation unavailable' }, { status: 502 });
  }
}
