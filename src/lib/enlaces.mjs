import { limpiar } from "./texto.mjs";

/**
 * Enlaces listos para abrir. La app no consulta estas bibliotecas.
 * @param {string} pais
 * @param {string} termino
 */
export function enlaces(pais, termino) {
  const c = limpiar(pais).toUpperCase();
  const q = limpiar(termino);
  if (!/^[A-Z]{2}$/.test(c) || !q) {
    throw new Error("Indica un país de dos letras y una palabra clave.");
  }
  const meta = new URL("https://www.facebook.com/ads/library/");
  meta.searchParams.set("active_status", "active");
  meta.searchParams.set("ad_type", "all");
  meta.searchParams.set("country", c);
  meta.searchParams.set("q", q);
  meta.searchParams.set("search_type", "keyword_unordered");
  meta.searchParams.set("media_type", "all");
  const salida = {
    meta: meta.toString(),
    tiktok: "https://ads.tiktok.com/business/creativecenter/inspiration/topads/pc/en",
    pinterest: "https://ads.pinterest.com/ads-repository/",
    youtube: "https://adstransparency.google.com/",
    youtubeMejores: "https://business.google.com/en-all/ad-solutions/youtube-ads/best-ads/",
  };
  for (const url of Object.values(salida)) {
    const u = new URL(url);
    if (u.protocol !== "https:") throw new Error("Enlace inseguro.");
  }
  return salida;
}

/**
 * @param {unknown} valor
 * @param {"instagram" | "facebook"} red
 */
export function enlaceRed(valor, red) {
  const v = limpiar(valor);
  if (!v) return "";
  const hosts = red === "instagram" ? ["instagram.com"] : ["facebook.com"];
  let candidato = v;
  if (!/^https:\/\//i.test(candidato)) {
    const handle = v.replace(/^@/, "");
    if (!/^[A-Za-z0-9._]{1,80}$/.test(handle)) return "";
    candidato = red === "instagram" ? `https://instagram.com/${handle}` : `https://facebook.com/${handle}`;
  }
  let url;
  try {
    url = new URL(candidato);
  } catch {
    return "";
  }
  if (url.protocol !== "https:" || url.username || url.password) return "";
  const host = url.hostname.toLowerCase();
  if (!hosts.some((h) => host === h || host.endsWith(`.${h}`))) return "";
  if (/token|signature|secret/i.test(url.toString())) return "";
  return url.toString();
}
