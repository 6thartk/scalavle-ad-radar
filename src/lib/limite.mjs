import { randomBytes } from "node:crypto";

const cubos = new Map();
const VENTANA = 10 * 60 * 1000;
const TOPE = 30;

/** @param {string} ip @param {number} [ahora] */
export function bloqueado(ip, ahora = Date.now()) {
  const slot = cubos.get(ip);
  if (!slot || ahora - slot.desde > VENTANA) return false;
  return slot.n >= TOPE;
}

/** @param {string} ip @param {number} [ahora] */
export function anotarFallo(ip, ahora = Date.now()) {
  const previo = cubos.get(ip);
  const slot = !previo || ahora - previo.desde > VENTANA ? { desde: ahora, n: 0 } : previo;
  slot.n += 1;
  cubos.set(ip, slot);
}

export function reiniciarIntentos() {
  cubos.clear();
}

/** Cada navegador lleva su propio contador en una cookie que emite el servidor. */
export function claveDeIntento(cookie) {
  if (typeof cookie === "string" && /^[a-f0-9]{32}$/.test(cookie)) return { clave: cookie, nueva: false };
  return { clave: randomBytes(16).toString("hex"), nueva: true };
}
