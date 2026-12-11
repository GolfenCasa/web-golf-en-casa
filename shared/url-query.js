// Preserve the original encoding of other parameters and accept relative URLs.
export function stripQueryParameterFromUrl(value, name) {
  if (typeof value !== "string") return value;
  const queryStart = value.indexOf("?");
  const hashStart = value.indexOf("#");
  if (queryStart === -1 || (hashStart !== -1 && hashStart < queryStart)) return value;

  const query = value.slice(queryStart + 1, hashStart === -1 ? undefined : hashStart);
  const parameters = query.split("&");
  const kept = parameters.filter((parameter) => !new URLSearchParams(parameter).has(name));
  if (kept.length === parameters.length) return value;

  const remainingQuery = kept.join("&");
  return `${value.slice(0, queryStart)}${remainingQuery ? `?${remainingQuery}` : ""}${hashStart === -1 ? "" : value.slice(hashStart)}`;
}
