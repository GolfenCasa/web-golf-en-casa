import { Buffer } from 'node:buffer';
import { timingSafeEqual } from 'node:crypto';

export class WebhookRequestError extends Error {
  constructor(status) {
    super(status === 413 ? 'Webhook body too large' : 'Unreadable webhook body');
    this.status = status;
  }
}

export function safeEqualBytes(left, right) {
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function readWebhookBody(request, limit = 3 * 1024 * 1024) {
  if (Number(request.headers.get('content-length')) > limit) {
    throw new WebhookRequestError(413);
  }
  if (!request.body) return Buffer.alloc(0);

  const chunks = [];
  let length = 0;
  let reader;
  try {
    reader = request.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) return Buffer.concat(chunks, length);
      length += value.length;
      if (length > limit) {
        reader.cancel().catch(() => {});
        throw new WebhookRequestError(413);
      }
      chunks.push(value);
    }
  } catch (error) {
    if (error instanceof WebhookRequestError) throw error;
    throw new WebhookRequestError(400);
  } finally {
    reader?.releaseLock();
  }
}
