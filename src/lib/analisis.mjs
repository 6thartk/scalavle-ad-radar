import { comparar, historial, normalizar } from "./scout.mjs";

/**
 * @param {{ plataforma: string, pais: string, consulta: string, status: string, filters: string, min_dias: number }} serie
 * @param {any[]} cortes
 */
export function analizarSerie(serie, cortes) {
  if (!cortes.length) return { error: "", historial: null, comparar: null, normalizados: [] };
  const raw = cortes.map((c) => {
    const item = {
      platform: serie.plataforma,
      country: serie.pais,
      query: serie.consulta,
      status: serie.status,
      filters: serie.filters,
      date: c.fecha,
      coverage: c.coverage,
      coverage_note: c.coverage_note,
      ads: (c.anuncios || []).map((a) => ({
        id: a.ad_id,
        page_name: a.marca,
        ad_creative_link_title: a.titulo,
        ad_delivery_start_time: a.inicio || undefined,
        ad_snapshot_url: a.url,
      })),
    };
    if (c.total_estimado != null) item.estimated_total_count = c.total_estimado;
    return item;
  });
  let normalizados;
  try {
    normalizados = normalizar(raw);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "No pude leer los cortes.", historial: null, comparar: null, normalizados: [] };
  }
  let hist = null;
  let error = "";
  try {
    hist = historial(normalizados, "semanal", serie.min_dias);
  } catch (e) {
    error = e instanceof Error ? e.message : "No pude comparar la serie.";
  }
  const consultados = normalizados.filter((c) => c.coverage === "consultado");
  let cmp = null;
  if (consultados.length >= 2) {
    try {
      cmp = comparar([consultados[consultados.length - 2]], [consultados[consultados.length - 1]]);
    } catch (e) {
      cmp = { error: e instanceof Error ? e.message : "No pude contrastar los dos últimos cortes." };
    }
  }
  return { error, historial: hist, comparar: cmp, normalizados };
}
