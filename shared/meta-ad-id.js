import { stripQueryParameterFromUrl } from "./url-query.js";

export const META_AD_ID_PARAM = "meta_ad_id";

export function stripMetaAdIdFromUrl(value) {
  return stripQueryParameterFromUrl(value, META_AD_ID_PARAM);
}
