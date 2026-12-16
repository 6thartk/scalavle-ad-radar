import { createHmac, timingSafeEqual } from "node:crypto";
import { NOMBRE_TOKEN_BOT } from "./config.mjs";
import { limpiar } from "./texto.mjs";

export function tokenBotConfigurado() {
  return (process.env[NOMBRE_TOKEN_BOT] ?? "").trim() !== "";
}

/** Comparación en tiempo constante. No acepta el código de acceso del equipo. */
export function tokenBotCoincide(autorizacion) {
  const esperado = (process.env[NOMBRE_TOKEN_BOT] ?? "").trim();
  const coincidencia = /^Bearer\s+(\S+)\s*$/i.exec(typeof autorizacion === "string" ? autorizacion : "");
  const intento = coincidencia ? coincidencia[1] : "";
  if (!esperado || !intento || intento.length > 500) return false;
  const mac = (valor) => createHmac("sha256", "scalavle-bot-cmp").update(valor).digest();
  return timingSafeEqual(mac(intento), mac(esperado));
}

/**
 * Firma Stripe: X-Radar-Signature: t=<segundos>,v1=<hex HMAC-SHA256 de "<t>.<cuerpo>">.
 * @param {string} cuerpo
 * @param {string} secreto
 * @param {number} [ahora]
 */
export function firmarEntrega(cuerpo, secreto, ahora = Math.floor(Date.now() / 1000)) {
  if (!secreto) throw new Error("Falta RADAR_BOT_TOKEN.");
  const t = String(ahora);
  const v1 = createHmac("sha256", secreto).update(`${t}.${cuerpo}`).digest("hex");
  return `t=${t},v1=${v1}`;
}

/**
 * @param {Record<string, unknown>} trabajo
 * @param {string} nombreCliente
 * @param {string} base
 */
export function cargaWebhook(trabajo, nombreCliente, base) {
  return {
    job_id: trabajo.id,
    client_id: trabajo.cliente_id,
    client_name: nombreCliente,
    brand_link: trabajo.enlace_marca,
    country: trabajo.pais,
    notes: trabajo.notas,
    results_api_base: base.replace(/\/$/, ""),
  };
}

/**
 * @param {string} enlace
 */
export function enlaceMarcaValido(enlace) {
  let url;
  try {
    url = new URL(limpiar(enlace));
  } catch {
    return "";
  }
  if (url.protocol !== "https:" || url.username || url.password) return "";
  const host = url.hostname.toLowerCase();
  const hosts = ["instagram.com", "facebook.com"];
  if (!hosts.some((h) => host === h || host.endsWith(`.${h}`))) return "";
  if (/token|signature|secret/i.test(url.toString())) return "";
  if ([...url.toString()].length > 300) return "";
  return url.toString();
}

function fallo(error) {
  return { ok: false, error: String(error) };
}

/**
 * @param {Record<string, unknown>} input
 * @returns {{ ok: false, error: string } | { ok: true, valor: { enlace: string, pais: string, notas: string } }}
 */
export function validarPedido(input) {
  const enlace = enlaceMarcaValido(String(input.enlace ?? input.brand_link ?? ""));
  if (!enlace) return fallo("El enlace tiene que ser HTTPS de Instagram o Facebook, sin credenciales.");
  const pais = limpiar(input.pais || input.country || "PE").toUpperCase();
  if (!/^[A-Z]{2}$/.test(pais)) return fallo("Indica un país en dos letras. Por defecto PE.");
  const notas = limpiar(input.notas ?? input.notes);
  if ([...notas].length > 1000) return fallo("Acorta las notas.");
  return { ok: true, valor: { enlace, pais, notas } };
}

/**
 * @param {Record<string, unknown>} input
 */
export function validarResumen(input) {
  const resumen = limpiar(input.resumen);
  if (!resumen) return fallo("Falta el resumen de la marca.");
  if ([...resumen].length > 4000) return fallo("Acorta el resumen.");
  const bruto = Array.isArray(input.palabras) ? input.palabras : [];
  if (bruto.length > 20) return fallo("Usa hasta 20 palabras.");
  const palabras = [];
  for (const item of bruto) {
    const p = limpiar(item);
    if (!p) continue;
    if ([...p].length > 80) return fallo("Hay una palabra demasiado larga.");
    palabras.push(p);
  }
  if (!palabras.length) return fallo("Indica las palabras que usaste.");
  const conteosIn = input.conteos;
  if (!conteosIn || typeof conteosIn !== "object" || Array.isArray(conteosIn)) return fallo("Los conteos tienen que ser un objeto.");
  const entradas = Object.entries(conteosIn);
  if (entradas.length > 12) return fallo("Hay demasiados conteos.");
  /** @type {Record<string, number>} */
  const conteos = {};
  for (const [clave, valor] of entradas) {
    const nombre = limpiar(clave);
    const n = Number(valor);
    if (!nombre || !Number.isInteger(n) || n < 0 || n > 10_000_000) return fallo("Cada conteo tiene que ser un entero de 0 en adelante.");
    conteos[nombre] = n;
  }
  return { ok: true, valor: { resumen, palabras, conteos } };
}

/**
 * @param {unknown} lista
 * @param {string[]} campos
 * @param {number} max
 */
function bloques(lista, campos, max) {
  if (!Array.isArray(lista)) return fallo("La lista no es válida.");
  if (lista.length > max) return fallo("Hay demasiados elementos.");
  const salida = [];
  for (const item of lista) {
    if (!item || typeof item !== "object") return fallo("Cada elemento tiene que ser un objeto.");
    /** @type {Record<string, string>} */
    const limpio = {};
    for (const campo of campos) {
      const texto = limpiar(item[campo]);
      if (!texto) return fallo(`Falta ${campo}.`);
      if ([...texto].length > 500) return fallo(`Acorta ${campo}.`);
      limpio[campo] = texto;
    }
    salida.push(limpio);
  }
  return { ok: true, valor: salida };
}

/**
 * @param {Record<string, unknown>} input
 */
export function validarHallazgos(input) {
  const patrones = bloques(input.patrones ?? [], ["titulo", "detalle"], 12);
  if (!patrones.ok) return patrones;
  const pruebas = bloques(input.pruebas ?? [], ["control", "variante", "indicador"], 6);
  if (!pruebas.ok) return pruebas;
  if (!patrones.valor.length && !pruebas.valor.length) return fallo("Incluye al menos un patrón o una prueba.");
  return { ok: true, valor: { patrones: patrones.valor, pruebas: pruebas.valor } };
}

/**
 * @param {Record<string, unknown>} input
 */
export function validarCierre(input) {
  const estado = limpiar(input.estado);
  if (estado !== "listo" && estado !== "fallido") return fallo("El cierre admite listo o fallido.");
  const error = limpiar(input.error);
  if (estado === "fallido" && !error) return fallo("Indica el motivo del fallo.");
  if ([...error].length > 500) return fallo("Acorta el motivo.");
  return { ok: true, valor: { estado, error: estado === "listo" ? "" : error } };
}
