import { env } from 'node:process';
import { parseAbAssignment, serializeAbAssignment } from '../../src/lib/ab-assignment.js';

const CRM_OUTCOMES = new Set(['created', 'updated', 'unchanged', 'duplicate', 'unmatched', 'conflict']);
const MAX_CLOCK_SKEW_MS = 5 * 60 * 1000;
const CRM_TIMEOUT_MS = 8500;

function normalizeEventId(provider, value) {
  if (typeof value !== 'string' || value.length > 450) return '';
  if (provider === 'whatsapp') return /^wamid\.[A-Za-z0-9+/=_-]+$/.test(value) ? value : '';
  return /^https:\/\/api\.calendly\.com\/scheduled_events\/[A-Za-z0-9-]+\/invitees\/[A-Za-z0-9-]+$/.test(value)
    ? value : '';
}

export async function recordInboundAbContact(event) {
  const { provider, occurredAt } = event ?? {};
  if ((provider !== 'whatsapp' && provider !== 'calendly') || !Number.isSafeInteger(occurredAt)
    || occurredAt <= 0 || occurredAt > Date.now() + MAX_CLOCK_SKEW_MS) return { outcome: 'unmatched' };

  const eventId = normalizeEventId(provider, event.eventId);
  const previousEventId = provider === 'calendly' ? normalizeEventId(provider, event.previousEventId) : '';
  const abReference = serializeAbAssignment(parseAbAssignment(event.abReference, occurredAt), occurredAt);
  if (!eventId || eventId === previousEventId || (!abReference && !previousEventId)) return { outcome: 'unmatched' };

  const rawEmail = typeof event.email === 'string' ? event.email.trim().toLowerCase() : '';
  const email = rawEmail.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail) ? rawEmail : '';
  const phone = typeof event.phone === 'string' && /^\+[1-9]\d{7,14}$/.test(event.phone) ? event.phone : '';
  const name = typeof event.name === 'string' ? event.name.replace(/\s+/g, ' ').trim().slice(0, 120) : '';
  if (!phone && !email && !previousEventId) return { outcome: 'unmatched' };

  const crmUrl = env.CRM_WEBHOOK_URL;
  const providerSecret = env.CRM_WEBHOOK_SECRET;
  if (!crmUrl || !providerSecret) throw new Error('CRM A/B receiver is not configured');

  const response = await fetch(crmUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    signal: AbortSignal.timeout(CRM_TIMEOUT_MS),
    body: JSON.stringify({
      operation: 'ab_provider_upsert_v1',
      // The legacy receiver must reject this envelope instead of recording an ordinary form.
      providerSecret,
      provider,
      eventId,
      occurredAt: new Date(occurredAt).toISOString(),
      ...(previousEventId && { previousEventId }),
      ...(abReference && { abReference }),
      ...(email && { email }),
      ...(phone && { phone }),
      ...(name && { name }),
    }),
  });
  if (!response.ok) throw new Error('CRM A/B receiver request failed');
  const result = await response.json();
  if (result?.ok !== true || !CRM_OUTCOMES.has(result.outcome)) throw new Error('CRM A/B receiver did not acknowledge the contact');
  return { outcome: result.outcome };
}
