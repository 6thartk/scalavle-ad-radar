import { WEBHOOK_ANALISIS } from "./config.mjs";
import { firmarEntrega } from "./bot.mjs";

/**
 * @param {Record<string, unknown>} carga
 * @param {{ secreto: string, url?: string, fetchImpl?: typeof fetch, ahora?: number }} opciones
 */
export async function entregarAnalisis(carga, opciones) {
  const url = opciones.url || WEBHOOK_ANALISIS;
  let destino;
  try {
    destino = new URL(url);
  } catch {
    throw new Error("La URL del webhook no es válida.");
  }
  if (destino.protocol !== "https:") throw new Error("El webhook tiene que ser HTTPS.");
  const cuerpo = JSON.stringify(carga);
  const firma = firmarEntrega(cuerpo, opciones.secreto, opciones.ahora);
  const fetchImpl = opciones.fetchImpl || fetch;
  const respuesta = await fetchImpl(url, {
    method: "POST",
    redirect: "error",
    headers: {
      "content-type": "application/json",
      "X-Radar-Signature": firma,
    },
    body: cuerpo,
    signal: AbortSignal.timeout(15000),
  });
  if (!respuesta.ok) throw new Error(`El webhook respondió ${respuesta.status}.`);
  return { firma, cuerpo };
}
