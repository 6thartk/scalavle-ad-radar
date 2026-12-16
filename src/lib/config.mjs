/** URL del bot que investiga. No es un secreto. */
export const WEBHOOK_ANALISIS =
  (process.env.RADAR_WEBHOOK_URL || "").trim() ||
  "https://api2.cursor.sh/automations/webhook/c9fad989-22b7-515b-9b20-c521b37a2e84";

/** Origen público donde el bot devuelve resultados. No es un secreto. */
export const BASE_PUBLICA = (
  (process.env.RADAR_PUBLIC_BASE_URL || "").trim() || "https://radar-anuncios-7652.apps.grok.bot"
).replace(/\/$/, "");

export const NOMBRE_TOKEN_BOT = "RADAR_BOT_TOKEN";
