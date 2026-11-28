export const AB_EXPERIMENT_NAME = 'landing_control_vs_landing_2';
export const AB_ASSIGNMENT_TTL = 30 * 24 * 60 * 60 * 1000;

const MAX_CLOCK_SKEW = 5 * 60 * 1000;
const UUID_V4 = /^(?:[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/i;
const REFERENCE = /^AGAB1:(control|landing_2):([0-9]{1,15}):([0-9a-f-]{36})$/i;

export function sanitizeAbAssignment(value, now = Date.now()) {
  if (value?.experimentName !== AB_EXPERIMENT_NAME) return null;
  const { variant, assignedAt, assignmentId } = value;
  if (variant !== 'control' && variant !== 'landing_2') return null;
  if (!Number.isSafeInteger(assignedAt) || assignedAt <= 0
    || assignedAt > now + MAX_CLOCK_SKEW || now - assignedAt >= AB_ASSIGNMENT_TTL) return null;
  if (typeof assignmentId !== 'string' || !UUID_V4.test(assignmentId)) return null;
  return { experimentName: AB_EXPERIMENT_NAME, variant, assignedAt, assignmentId: assignmentId.toLowerCase() };
}

export function serializeAbAssignment(value, now = Date.now()) {
  const assignment = sanitizeAbAssignment(value, now);
  return assignment ? `AGAB1:${assignment.variant}:${assignment.assignedAt}:${assignment.assignmentId}` : null;
}

export function parseAbAssignment(value, now = Date.now()) {
  const match = typeof value === 'string' && value.trim().match(REFERENCE);
  if (!match) return null;
  return sanitizeAbAssignment({
    experimentName: AB_EXPERIMENT_NAME,
    variant: match[1].toLowerCase(),
    assignedAt: Number(match[2]),
    assignmentId: match[3],
  }, now);
}
