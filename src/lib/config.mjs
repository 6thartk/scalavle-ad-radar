export const NOMBRE_TOKEN_BOT = "RADAR_BOT_TOKEN";
export const MENSAJE_SIN_ANALISIS = "El análisis automático no está configurado";

/** @param {unknown} valor */
export function urlHttps(valor) {
  const texto = String(valor ?? "").trim();
  if (!texto) return "";
  let url;
  try {
    url = new URL(texto);
  } catch {
    return "";
  }
  if (url.protocol !== "https:" || url.username || url.password) return "";
  return url.toString();
}

/** Sin las tres variables en HTTPS (el token no es una URL), no hay envío. */
export function configuracionAnalisis() {
  const webhook = urlHttps(process.env.RADAR_WEBHOOK_URL);
  const base = urlHttps(process.env.RADAR_PUBLIC_BASE_URL).replace(/\/$/, "");
  const token = (process.env[NOMBRE_TOKEN_BOT] || "").trim();
  if (!webhook || !base || !token) return null;
  return { webhook, base, token };
}
