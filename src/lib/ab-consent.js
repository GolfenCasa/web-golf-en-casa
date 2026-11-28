import { AB_ASSIGNMENT_TTL, sanitizeAbAssignment } from './ab-assignment.js';

export const AB_VARIANT_KEY = 'golf_en_casa_ab_landing_v1';
export const AB_PENDING_KEY = 'golf_en_casa_ab_pending_v1';
export const AB_MEASURED_KEY = 'golf_en_casa_ab_measured_v1';
const measuredAssignments = new WeakMap();

// The API is unavailable until CookieYes finishes loading. That is not rejection.
export function getAbConsentState() {
  try {
    const consent = typeof window !== 'undefined' && window.getCkyConsent?.();
    if (!consent || typeof consent.isUserActionCompleted !== 'boolean') return 'loading';
    if (!consent.isUserActionCompleted) return 'pending';
    if (consent.categories?.analytics === true) return 'granted';
    if (consent.categories?.analytics === false) return 'denied';
    return 'loading';
  } catch { return 'loading'; }
}

export function clearAbStorage() {
  if (typeof window === 'undefined') return;
  measuredAssignments.delete(window);
  try { window.localStorage.removeItem(AB_VARIANT_KEY); } catch { /* Storage may be blocked. */ }
  try { window.localStorage.removeItem(AB_MEASURED_KEY); } catch { /* Storage may be blocked. */ }
  try { window.sessionStorage.removeItem(AB_PENDING_KEY); } catch { /* Storage may be blocked. */ }
}

export function canMeasureAb() {
  const state = getAbConsentState();
  if (state === 'denied') clearAbStorage();
  return state === 'granted';
}

export function readAbVariant(now = Date.now()) {
  if (!canMeasureAb()) return null;
  try {
    const data = JSON.parse(window.localStorage.getItem(AB_VARIANT_KEY));
    if (data?.expiresAt > now && ['control', 'landing_2'].includes(data.variant)) return data.variant;
    window.localStorage.removeItem(AB_VARIANT_KEY);
  } catch { /* Ignore legacy values and unavailable storage. */ }
  return null;
}

export function saveAbVariant(variant, now = Date.now()) {
  if (!canMeasureAb()) return;
  try {
    window.localStorage.setItem(AB_VARIANT_KEY, JSON.stringify({ variant, expiresAt: now + AB_ASSIGNMENT_TTL }));
  } catch { /* Navigation remains available. */ }
}

export function readMeasuredAbAssignment() {
  if (typeof window === 'undefined' || window.__GOLF_EN_CASA_TRACKING_ENABLED__ === false || !canMeasureAb()) return null;
  try {
    const stored = sanitizeAbAssignment(JSON.parse(window.localStorage.getItem(AB_MEASURED_KEY)));
    if (stored) return stored;
  } catch { /* Storage is optional. */ }
  return sanitizeAbAssignment(measuredAssignments.get(window));
}

export function saveMeasuredAbAssignment(value) {
  if (!canMeasureAb()) return;
  const assignment = sanitizeAbAssignment(value);
  if (!assignment) return;
  measuredAssignments.set(window, assignment);
  try { window.localStorage.setItem(AB_MEASURED_KEY, JSON.stringify(assignment)); } catch { /* Storage is optional. */ }
}
