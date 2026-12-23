import {
  isOpenAIAdsClickReference,
  OPENAI_ADS_NOTICE_VERSION,
} from "../../shared/openai-ads-measurement.js";
import { getMeasurementConsent } from "./consent.js";

// Only persist after BOTH an explicit OpenAI form choice and advertising
// storage consent. Do not mix with generic attribution, URLs, CRM or GTM.
export const OPENAI_ADS_SESSION_KEY = "aqui_golf_openai_ads_session_v1";
const SESSION_TTL_MS = 30 * 60 * 1000;
let clickReference;
let expiresAt = 0;
let formConsentGranted = false;
let referenceWasStored = false;

function removeStoredReference() {
  try {
    window.sessionStorage?.removeItem(OPENAI_ADS_SESSION_KEY);
  } catch {
    // Private mode / disabled storage must never block the lead form.
  }
}

function validReference() {
  if (isOpenAIAdsClickReference(clickReference) && expiresAt > Date.now()) return clickReference;
  return undefined;
}

export function initializeOpenAIAdsClickReference() {
  // The head script takes the reference out of the landing URL before GTM starts.
  // A new (even invalid or duplicated) incoming reference supersedes any
  // earlier stored click. A plain reload must not read storage before consent.
  const hadLandingReference = Object.prototype.hasOwnProperty.call(window, "__aquiGolfOpenAIAdsClickReference");
  const reference = window.__aquiGolfOpenAIAdsClickReference;
  delete window.__aquiGolfOpenAIAdsClickReference;
  if (hadLandingReference) {
    clearOpenAIAdsClickReference();
    if (isOpenAIAdsClickReference(reference)) {
      clickReference = reference;
      expiresAt = Date.now() + SESSION_TTL_MS;
    }
  }
}

export function hasOpenAIAdsClickReference() {
  return Boolean(validReference());
}

function rememberReference() {
  if (!formConsentGranted || !getMeasurementConsent().advertising) return;
  try {
    const storage = window.sessionStorage;
    if (!storage) return;
    if (!validReference()) {
      // Only after the visitor actively ticks the optional checkbox on this
      // form; an unchecked form or generic cookie acceptance never reads it.
      const saved = JSON.parse(storage.getItem(OPENAI_ADS_SESSION_KEY) || "null");
      const now = Date.now();
      if (saved?.noticeVersion !== OPENAI_ADS_NOTICE_VERSION ||
          !isOpenAIAdsClickReference(saved.clickReference) ||
          !Number.isFinite(saved.expiresAt) ||
          saved.expiresAt <= now || saved.expiresAt > now + SESSION_TTL_MS) {
        removeStoredReference();
        return;
      }
      clickReference = saved.clickReference;
      expiresAt = saved.expiresAt;
      referenceWasStored = true;
    }
    // Preserve original expiry; rechecking, navigating and reloading do not extend it.
    storage.setItem(OPENAI_ADS_SESSION_KEY, JSON.stringify({
      clickReference,
      expiresAt,
      noticeVersion: OPENAI_ADS_NOTICE_VERSION,
    }));
    referenceWasStored = true;
  } catch {
    // Measurement storage is optional and may be denied by the browser.
  }
}

export function setOpenAIAdsFormConsent(granted) {
  formConsentGranted = granted === true;
  if (formConsentGranted) rememberReference();
  else clearOpenAIAdsClickReference();
}

// Navigating away unchecks the next form; a previously permitted, unexpired
// session reference can only be reused after another explicit form choice.
export function leaveOpenAIAdsForm() {
  formConsentGranted = false;
}

export function clearOpenAIAdsClickReference() {
  clickReference = undefined;
  expiresAt = 0;
  referenceWasStored = false;
  formConsentGranted = false;
  removeStoredReference();
}

export function observeOpenAIAdsStorageConsent() {
  const update = () => {
    let choice;
    try {
      choice = window.getCkyConsent?.();
    } catch {
      return;
    }
    if (choice?.isUserActionCompleted !== true) return;
    if (choice.categories?.advertisement === true) {
      rememberReference();
    } else {
      removeStoredReference();
      // A revoked storage permission must not forward a persisted identifier.
      // An unpersisted landing reference remains memory-only, as before.
      if (referenceWasStored) {
        clickReference = undefined;
        expiresAt = 0;
        referenceWasStored = false;
      }
    }
  };
  const events = ["cookieyes_banner_load", "cookieyes_banner_loaded", "cookieyes_consent_update"];
  events.forEach(event => document.addEventListener(event, update));
  update();
  return () => events.forEach(event => document.removeEventListener(event, update));
}

export function getOpenAIAdsMeasurement(consentGranted) {
  if (consentGranted !== true) return undefined;
  // CookieYes can load after the form checkbox was selected.
  rememberReference();
  const reference = referenceWasStored && !getMeasurementConsent().advertising
    ? undefined : validReference();
  return {
    consentGranted: true,
    noticeVersion: OPENAI_ADS_NOTICE_VERSION,
    ...(reference ? { clickReference: reference } : {}),
  };
}
