import { diasDesde } from "./fechas.mjs";
import { limpiar } from "./texto.mjs";
import { motivoVisible } from "./referencia.mjs";

function recortar(s, n) {
  const t = limpiar(s);
  return [...t].slice(0, n).join("") || "Anuncio ganador";
}

/**
 * @param {any[]} refs
 * @param {string} hoy
 */
export function muestraYNotas(refs, hoy) {
  const grupos = new Map();
  for (const ref of refs) {
    if (!/^\d{6,32}$/.test(String(ref.library_id || ""))) continue;
    const pais = ref.pais || "PE";
    const query = limpiar(ref.consulta) || "referencias";
    const clave = `${pais}\n${query}`;
    if (!grupos.has(clave)) grupos.set(clave, { pais, query, ads: [], notas: {} });
    const g = grupos.get(clave);
    if (g.ads.some((a) => a.id === ref.library_id)) continue;
    const porQue = motivoVisible(ref, hoy);
    const ad = {
      id: ref.library_id,
      page_name: ref.anunciante,
      ad_creative_link_title: ref.oferta || "",
      ad_snapshot_url: `https://www.facebook.com/ads/library/?id=${ref.library_id}`,
      ganador: Boolean(ref.ganador),
      por_que_ganador: porQue,
    };
    if (ref.fecha_inicio) ad.ad_delivery_start_time = ref.fecha_inicio;
    if (pais === "PE") ad.currency = "PEN";
    g.ads.push(ad);
    const visual = { nivel: ref.nivel };
    if (ref.fecha_revision) visual.fecha = ref.fecha_revision;
    if (ref.nivel !== "metadatos") {
      if (ref.formato) visual.formato = ref.formato;
      if (ref.cta) visual.cta = ref.cta;
    }
    if (ref.nivel === "video" && ref.hook) visual.apertura = ref.hook;
    const nota = {
      estado: ref.ganador ? "probar" : "revisar",
      angulo: recortar(ref.oferta || ref.anunciante, 140),
      motivo: [ref.visto, ref.inferido, ref.notas].map((x) => limpiar(x)).filter(Boolean).join(" ") || "Ficha anotada por el equipo.",
      prueba: "",
      ganador: Boolean(ref.ganador),
      por_que_ganador: porQue,
      visual,
    };
    if (ref.visto) nota.visto = ref.visto;
    if (ref.inferido) nota.inferido = ref.inferido;
    if (ref.versiones) nota.versiones = ref.versiones;
    const dias = ref.fecha_inicio ? diasDesde(ref.fecha_inicio, hoy) : null;
    if (dias != null && dias >= 0) nota.dias_desde_inicio = dias;
    if (Array.isArray(ref.senales) && ref.senales.length) nota.senales = ref.senales;
    g.notas[`Meta:${pais}:${ref.library_id}`] = nota;
  }
  const muestra = [];
  const notas = {};
  for (const g of grupos.values()) {
    if (!g.ads.length) continue;
    muestra.push({
      platform: "Meta",
      query: g.query,
      country: g.pais,
      status: "ACTIVE",
      date: hoy,
      coverage: "consultado",
      filters: "muestra anotada por el equipo · sin extracción automática",
      ads: g.ads,
    });
    Object.assign(notas, g.notas);
  }
  return { muestra, notas };
}
