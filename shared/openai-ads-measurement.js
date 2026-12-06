export const OPENAI_ADS_NOTICE_VERSION = "2026-12-06-v1";

export function isOpenAIAdsClickReference(value) {
  return (
    typeof value === "string" &&
    value === value.trim() &&
    /^[A-Za-z0-9_-]{16,2048}={0,2}$/.test(value) &&
    /[A-Za-z]/.test(value)
  );
}
