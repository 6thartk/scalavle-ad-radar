import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const COOKIE = "scalavle_sesion";
const DIAS = 7;

export function nuevoSecreto() {
  return randomBytes(32).toString("hex");
}

/** @param {number} exp @param {string} keyHex */
export function firmar(exp, keyHex) {
  const payload = Buffer.from(JSON.stringify({ exp }), "utf8").toString("base64url");
  const sig = createHmac("sha256", Buffer.from(keyHex, "hex")).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

/** @param {string} token @param {string} keyHex @param {number} [ahora] */
export function leerFirma(token, keyHex, ahora = Date.now() / 1000) {
  if (!token || !keyHex || !token.includes(".")) return false;
  const i = token.indexOf(".");
  const payload = token.slice(0, i);
  const sig = token.slice(i + 1);
  const expected = createHmac("sha256", Buffer.from(keyHex, "hex")).update(payload).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return Boolean(data && typeof data.exp === "number" && data.exp > ahora);
  } catch {
    return false;
  }
}

export function expiraEn(ahora = Date.now()) {
  return Math.floor(ahora / 1000) + DIAS * 24 * 60 * 60;
}

export const MAX_AGE = DIAS * 24 * 60 * 60;

/** @param {Request} req */
export function cookieSeguro(req) {
  const proto = (req.headers.get("x-forwarded-proto") || "").split(",")[0].trim().toLowerCase();
  if (proto === "https") return true;
  if (proto === "http") return false;
  try {
    return new URL(req.url).protocol === "https:";
  } catch {
    return false;
  }
}
