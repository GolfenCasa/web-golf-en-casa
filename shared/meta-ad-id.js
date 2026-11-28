export const META_AD_ID_PARAM = "meta_ad_id";

// A form can receive a relative path. Preserve its shape, hash and any other query parameters.
export function stripMetaAdIdFromUrl(value) {
  if (typeof value !== "string") return value;
  const queryStart = value.indexOf("?");
  const hashStart = value.indexOf("#");
  if (queryStart === -1 || (hashStart !== -1 && hashStart < queryStart)) return value;

  const query = value.slice(queryStart + 1, hashStart === -1 ? undefined : hashStart);
  const parameters = query.split("&");
  const kept = parameters.filter((parameter) => !new URLSearchParams(parameter).has(META_AD_ID_PARAM));
  if (kept.length === parameters.length) return value;

  const remainingQuery = kept.join("&");
  return `${value.slice(0, queryStart)}${remainingQuery ? `?${remainingQuery}` : ""}${hashStart === -1 ? "" : value.slice(hashStart)}`;
}
