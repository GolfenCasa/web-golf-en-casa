import { parseAbAssignment, serializeAbAssignment } from './ab-assignment.js';
import { getMeasuredAbAssignment } from './ab-experiment.js';

const MAX_UTM_LENGTH = 255;
// Calendly sends this supported field back in each invitee's tracking data.
const AB_CONTENT = /(?:^|\|)(AGAB1:(?:control|landing_2):[0-9]{1,15}:[0-9a-f-]{36})$/i;

export function decodeCalendlyTracking(tracking, now = Date.now()) {
  const match = typeof tracking?.utm_content === 'string'
    ? tracking.utm_content.match(AB_CONTENT)
    : null;

  if (!match) return { tracking, assignment: null };

  return {
    tracking: { ...tracking, utm_content: tracking.utm_content.slice(0, match.index) || null },
    assignment: parseAbAssignment(match[1], now),
  };
}

export function appendCalendlyAssignment(url) {
  if (url.protocol !== 'https:' || url.hostname !== 'calendly.com') return false;

  const current = url.searchParams.get('utm_content');
  const { tracking } = decodeCalendlyTracking({ utm_content: current });
  const token = serializeAbAssignment(getMeasuredAbAssignment());
  let content = tracking.utm_content;

  if (token) {
    const roomForContent = MAX_UTM_LENGTH - token.length - 1;
    // Keep the token intact and never cut an emoji in the middle of a surrogate pair.
    const prefix = content?.slice(0, roomForContent).replace(/[\uD800-\uDBFF]$/, '');
    content = prefix ? `${prefix}|${token}` : token;
  }

  if (content === current) return false;
  if (content === null) url.searchParams.delete('utm_content');
  else url.searchParams.set('utm_content', content);
  return true;
}
