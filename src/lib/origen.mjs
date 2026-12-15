/** @param {Headers} headers */
export function origenPermitido(headers) {
  const site = headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return true;
  if (site) return false;
  const origin = headers.get("origin");
  return Boolean(origin && origin !== "null");
}
