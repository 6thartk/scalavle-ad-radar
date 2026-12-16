import { createHmac, timingSafeEqual } from "node:crypto";

export const NOMBRE_CODIGO = "SCALAVLE_RADAR_GATE";

export function codigoConfigurado() {
  return (process.env[NOMBRE_CODIGO] ?? "").trim() !== "";
}

/** @param {unknown} intento */
export function codigoCoincide(intento) {
  const esperado = (process.env[NOMBRE_CODIGO] ?? "").trim();
  if (!esperado || typeof intento !== "string" || intento.length === 0 || intento.length > 200) return false;
  const mac = (valor) => createHmac("sha256", "scalavle-radar-cmp").update(valor).digest();
  return timingSafeEqual(mac(intento), mac(esperado));
}
