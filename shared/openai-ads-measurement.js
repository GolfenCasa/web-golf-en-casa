import { stripQueryParameterFromUrl } from "./url-query.js";

export const OPENAI_ADS_NOTICE_VERSION = "2026-12-23-v2";

// An already-loaded v1 form still authorizes the same server event, not storage.
export function isOpenAIAdsMeasurementNotice(value) {
  return value === OPENAI_ADS_NOTICE_VERSION || value === "2026-12-06-v1";
}
export const OPENAI_ADS_CLICK_REFERENCE_PARAM = "oppref";

export function stripOpenAIAdsClickReferenceFromUrl(value) {
  return stripQueryParameterFromUrl(value, OPENAI_ADS_CLICK_REFERENCE_PARAM);
}

export function isOpenAIAdsClickReference(value) {
  return (
    typeof value === "string" &&
    value === value.trim() &&
    /^[A-Za-z0-9_-]{16,2048}={0,2}$/.test(value) &&
    /[A-Za-z]/.test(value)
  );
}
