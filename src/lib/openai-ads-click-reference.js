import {
  isOpenAIAdsClickReference,
  OPENAI_ADS_NOTICE_VERSION,
} from "../../shared/openai-ads-measurement.js";

let clickReference;

export function initializeOpenAIAdsClickReference() {
  // The head script takes the reference out of the landing URL before GTM starts.
  const reference = window.__aquiGolfOpenAIAdsClickReference;
  delete window.__aquiGolfOpenAIAdsClickReference;
  if (isOpenAIAdsClickReference(reference)) clickReference = reference;
}

export function hasOpenAIAdsClickReference() {
  return Boolean(clickReference);
}

export function getOpenAIAdsMeasurement(consentGranted) {
  if (consentGranted !== true) return undefined;
  return {
    consentGranted: true,
    noticeVersion: OPENAI_ADS_NOTICE_VERSION,
    ...(clickReference ? { clickReference } : {}),
  };
}
