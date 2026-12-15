import { diasDesde, fechaValida, hoyLima } from "./fechas.mjs";
import { limpiar, medir } from "./texto.mjs";

export const NIVELES = ["video", "imagen", "primer cuadro", "metadatos"];

export const SENALES = [
  ["dias_activo", "Días activo desde la fecha de inicio"],
  ["numero_versiones", "Número de versiones"],
  ["varias_copias", "Varias copias o variantes del mismo anunciante"],
  ["oferta_repetida", "Oferta repetida en el mercado"],
  ["formato_repetido", "Formato que se repite"],
];

export const AYUDA_NIVEL = {
  video: "Viste el video, completo o al menos los primeros seis segundos. Puedes anotar hook, formato y CTA.",
  imagen: "Viste la pieza estática o todas las tarjetas del carrusel. El hook de video no corresponde.",
  "primer cuadro": "Solo viste la miniatura o el primer fotograma. No describas la apertura.",
  metadatos: "La ficha no dejó ver la pieza. Anota título, página y fechas. No describas formato, hook ni CTA.",
};

const CODIGOS = new Set(SENALES.map(([c]) => c));
const SUFIJO = "Señal pública: no estima ventas, gasto ni permanencia de la pauta.";

/**
 * @param {{ senales?: string[], texto?: unknown, dias?: number | null, versiones?: number }} partes
 */
export function componerPorQue({ senales = [], texto = "", dias = null, versiones = 0 }) {
  const set = new Set(senales);
  const frases = [];
  if (set.has("dias_activo") && dias != null) {
    if (dias < 0) frases.push("La fecha de inicio en la ficha es posterior a hoy.");
    else if (dias === 0) frases.push("La fecha de inicio en la ficha es hoy.");
    else frases.push(`Lleva ${dias} ${dias === 1 ? "día" : "días"} desde la fecha de inicio en la ficha.`);
  }
  if (set.has("numero_versiones") && Number(versiones) > 0) {
    frases.push(`Número de versiones: ${Number(versiones)}.`);
  }
  if (set.has("varias_copias")) frases.push("Hay varias copias o variantes del mismo anunciante.");
  if (set.has("oferta_repetida")) frases.push("La oferta se repite en el mercado.");
  if (set.has("formato_repetido")) frases.push("El formato se repite en otras fichas.");
  const libre = limpiar(texto);
  if (libre) frases.push(libre);
  if (!frases.length) return "";
  return `${frases.join(" ")} ${SUFIJO}`;
}

/**
 * Recalcula los días al mostrar o exportar, para que el número no quede congelado.
 * @param {Record<string, any>} ref
 * @param {string} hoy
 */
export function motivoVisible(ref, hoy) {
  const inicio = ref.fechaInicio || ref.fecha_inicio || "";
  const armado = componerPorQue({
    senales: Array.isArray(ref.senales) ? ref.senales : [],
    texto: ref.porQueTexto ?? ref.por_que_texto ?? "",
    dias: inicio ? diasDesde(inicio, hoy) : null,
    versiones: Number(ref.versiones) || 0,
  });
  return armado || limpiar(ref.porQue || ref.por_que);
}

/**
 * @param {string} error
 * @returns {{ ok: false, error: string }}
 */
function fallo(error) {
  return { ok: false, error: String(error) };
}

/**
 * @param {Record<string, any>} input
 * @returns {{ ok: false, error: string } | { ok: true, valor: {
 *   anunciante: string, libraryId: string, pais: string, consulta: string, fechaInicio: string,
 *   fechaRevision: string, formato: string, versiones: number, hook: string, oferta: string, cta: string,
 *   notas: string, visto: string, inferido: string, nivel: string, ganador: boolean, porQue: string,
 *   porQueTexto: string, senales: string[], url: string
 * } }}
 */
export function validarReferencia(input) {
  const anunciante = limpiar(input.anunciante);
  if (!anunciante) return fallo("Indica el anunciante. Tiene que ser otra marca, no el cliente.");
  if ([...anunciante].length > 160) return fallo("Acorta el nombre del anunciante.");
  const libraryId = limpiar(input.library_id ?? input.libraryId);
  if (!/^\d{6,32}$/.test(libraryId)) return fallo("El ID de la Biblioteca es numérico. Lo ves en la ficha del anuncio.");
  const pais = limpiar(input.pais || "PE").toUpperCase();
  if (!/^[A-Z]{2}$/.test(pais)) return fallo("Indica un país en dos letras. Por defecto PE.");
  const consulta = medir(input.consulta, 80);
  if (consulta.largo) return fallo("Acorta la palabra de la búsqueda.");
  const fechaInicio = limpiar(input.fecha_inicio ?? input.fechaInicio);
  if (fechaInicio && !fechaValida(fechaInicio)) return fallo("La fecha de inicio no es válida.");
  const hoy = input.hoy && fechaValida(input.hoy) ? input.hoy : hoyLima();
  const fechaRevision = limpiar(input.fecha_revision ?? input.fechaRevision) || hoy;
  if (!fechaValida(fechaRevision)) return fallo("La fecha de revisión no es válida.");
  const nivel = limpiar(input.nivel);
  if (!NIVELES.includes(nivel)) return fallo("Elige el nivel de evidencia: video, imagen, primer cuadro o metadatos.");
  let formato = limpiar(input.formato);
  let hook = limpiar(input.hook);
  let cta = limpiar(input.cta);
  if (nivel === "metadatos" && (formato || hook || cta)) {
    return fallo("Con solo metadatos no describas formato, hook ni llamada a la acción.");
  }
  if (nivel !== "video" && hook) return fallo("El hook (apertura de 0 a 3 s) solo se anota si viste el video.");
  if (nivel === "metadatos") {
    formato = "";
    hook = "";
    cta = "";
  }
  if (nivel !== "video") hook = "";
  for (const [texto, max, etiqueta] of [
    [formato, 300, "el formato"],
    [hook, 500, "el hook"],
    [cta, 300, "la llamada a la acción"],
  ]) {
    if ([...texto].length > max) return fallo(`Acorta ${etiqueta}.`);
  }
  const brutoVersiones = input.versiones === "" || input.versiones == null ? 1 : Number(input.versiones);
  if (!Number.isInteger(brutoVersiones) || brutoVersiones < 1 || brutoVersiones > 99) {
    return fallo("El número de versiones tiene que ser un entero de 1 a 99.");
  }
  const oferta = medir(input.oferta, 400);
  const notas = medir(input.notas, 2000);
  const visto = medir(input.visto, 2000);
  const inferido = medir(input.inferido, 2000);
  const libre = medir(input.por_que_texto ?? input.porQueTexto, 800);
  for (const campo of [oferta, notas, visto, inferido, libre]) {
    if (campo.largo) return fallo("Uno de los textos es demasiado largo.");
  }
  const pedidas = new Set(
    (Array.isArray(input.senales) ? input.senales : []).map((s) => limpiar(s)).filter((s) => CODIGOS.has(s)),
  );
  const senales = SENALES.map(([c]) => c).filter((c) => pedidas.has(c));
  if (senales.includes("dias_activo") && !fechaInicio) {
    return fallo("Indica la fecha de inicio para calcular los días activo.");
  }
  const dias = fechaInicio ? diasDesde(fechaInicio, hoy) : null;
  const porQue = componerPorQue({ senales, texto: libre.valor, dias, versiones: brutoVersiones });
  if (!porQue) return fallo("Explica por qué es ganador: elige una señal pública o escribe el motivo.");
  if ([...porQue].length > 2000) return fallo("Acorta el motivo de anuncio ganador.");
  const ganador = input.ganador === true || input.ganador === "true" || input.ganador === "on";
  return {
    ok: true,
    valor: {
      anunciante,
      libraryId,
      pais,
      consulta: consulta.valor,
      fechaInicio,
      fechaRevision,
      formato,
      versiones: brutoVersiones,
      hook,
      oferta: oferta.valor,
      cta,
      notas: notas.valor,
      visto: visto.valor,
      inferido: inferido.valor,
      nivel,
      ganador,
      porQue,
      porQueTexto: libre.valor,
      senales,
      url: `https://www.facebook.com/ads/library/?id=${libraryId}`,
    },
  };
}
