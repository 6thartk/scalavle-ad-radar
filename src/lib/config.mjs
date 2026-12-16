/** Destino del encargo. Solo existe si el entorno lo define. */
export function webhookAnalisis() {
  return (process.env.RADAR_WEBHOOK_URL || "").trim();
}

/** Origen público al que el bot devuelve resultados. Solo existe si el entorno lo define. */
export function basePublica() {
  return (process.env.RADAR_PUBLIC_BASE_URL || "").trim().replace(/\/$/, "");
}

export const NOMBRE_TOKEN_BOT = "RADAR_BOT_TOKEN";
