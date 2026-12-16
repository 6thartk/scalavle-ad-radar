/** Solo el mismo sitio. Si el navegador no dice de dónde viene la petición, no se acepta. */
export function origenPermitido(headers) {
  const site = headers.get("sec-fetch-site");
  return site === "same-origin" || site === "none";
}
