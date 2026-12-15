import { fecha, sumarDias, diasDesde } from "./fechas.mjs";
import { limpiar } from "./texto.mjs";

export const HOSTS = {
  Meta: ["facebook.com"],
  TikTok: ["tiktok.com"],
  Pinterest: ["pinterest.com"],
  YouTube: ["google.com", "youtube.com", "youtu.be"],
};
const ESTADOS = new Set(["probar", "revisar", "descartar"]);
const NIVELES = new Set(["video", "imagen", "primer cuadro", "metadatos"]);
const COBERTURA = new Set(["consultado", "pendiente", "sin cobertura"]);
const FRECUENCIAS = { diario: 1, interdiario: 2, semanal: 7 };
const CLAVES = ["platform", "country", "query", "status", "filters"];

/** @param {string} s @param {string} platform */
export function enlace(s, platform) {
  const texto = typeof s === "string" ? s : "";
  const hosts = HOSTS[platform];
  let u;
  try {
    u = new URL(texto);
  } catch {
    u = null;
  }
  const host = u?.hostname || "";
  const okHost = Boolean(hosts && hosts.some((x) => host === x || host.endsWith(`.${x}`)));
  if (!u || u.protocol !== "https:" || u.username || u.password || !okHost || /token|signature|secret|api.key|[\s\\]/i.test(texto)) {
    throw new Error("Usa una ficha pública HTTPS del dominio oficial sin credenciales.");
  }
  return texto;
}

/** @param {string} url @param {string} platform */
export function hrefPublico(url, platform) {
  try {
    return enlace(url, platform);
  } catch {
    return "";
  }
}

/** @param {any} v */
export function visual(v) {
  if (!v || typeof v !== "object") throw new Error("visual debe ser un objeto.");
  const r = {};
  for (const k of ["nivel", "formato", "apertura", "demostracion", "texto", "cta"]) {
    const x = limpiar(v[k]);
    if (x) r[k] = x;
  }
  if (!r.nivel) r.nivel = "metadatos";
  if (!NIVELES.has(r.nivel)) throw new Error("Nivel visual no válido. Usa video, imagen, primer cuadro o metadatos.");
  if (r.nivel === "metadatos" && Object.keys(r).length > 1) throw new Error("Con solo metadatos no describas la pieza.");
  if (r.nivel !== "video" && (r.apertura || r.demostracion)) {
    throw new Error("Apertura y demostración requieren haber visto el video.");
  }
  if (v.fecha) r.fecha = fecha(v.fecha);
  return r;
}

/** @param {any} datos */
export function normalizar(datos) {
  let lista = datos;
  if (lista && !Array.isArray(lista) && typeof lista === "object") lista = [lista];
  if (!Array.isArray(lista) || !lista.length) throw new Error("Necesito al menos un corte.");
  const cortes = [];
  for (const d of lista) {
    const plat = d.platform;
    if (!HOSTS[plat]) throw new Error("Plataforma no válida.");
    let payload = Object.prototype.hasOwnProperty.call(d, "results") ? d.results : d;
    if (typeof payload === "string") payload = JSON.parse(payload);
    if (!payload || !Array.isArray(payload.ads)) throw new Error("ads debe ser una lista de fichas.");
    const pais = limpiar(d.country).toUpperCase();
    if (!/^[A-Z]{2}$/.test(pais)) throw new Error("Indica un país en dos letras.");
    let cob = limpiar(d.coverage);
    if (!cob) cob = payload.ads.length ? "consultado" : "pendiente";
    if (!COBERTURA.has(cob)) throw new Error("Cobertura no válida. Usa consultado, pendiente o sin cobertura.");
    if (cob !== "consultado" && payload.ads.length) throw new Error("Un canal pendiente o sin cobertura no lleva fichas.");
    const c = {
      platform: plat,
      country: pais,
      date: fecha(d.date),
      query: limpiar(d.query),
      status: limpiar(d.status),
      filters: limpiar(d.filters),
      estimated: payload.estimated_total_count ?? null,
      coverage: cob,
      coverage_note: limpiar(d.coverage_note),
      rows: [],
    };
    if (!c.date || !c.query) throw new Error("Faltan la fecha o la consulta.");
    const vistos = new Set();
    for (const a of payload.ads) {
      const id = limpiar(a.id);
      if (!id) throw new Error("ID vacío.");
      if (vistos.has(id)) continue;
      vistos.add(id);
      c.rows.push({
        id,
        brand: limpiar(a.page_name) || "Marca sin verificar",
        page: limpiar(a.page_id),
        title: limpiar(a.ad_creative_link_title),
        body: limpiar(a.ad_creative_body),
        start: fecha(a.ad_delivery_start_time),
        created: fecha(a.ad_creation_time),
        signal: limpiar(a.signal),
        objective: limpiar(a.objective),
        url: enlace(a.ad_snapshot_url, plat),
      });
    }
    cortes.push(c);
  }
  return cortes;
}

function claveDe(platform, country, a) {
  const ident = a.page || (a.brand !== "Marca sin verificar" ? a.brand.toLowerCase() : a.id);
  if (a.title) return JSON.stringify([platform, country, ident, a.title.toLowerCase()]);
  return JSON.stringify([platform, country, ident, null, a.id]);
}

/** @param {any[]} cortes @param {Record<string, any>} notas */
export function agrupar(cortes, notas) {
  const libro = notas && typeof notas === "object" ? notas : {};
  const mapa = new Map();
  const ids = new Set();
  cortes.forEach((c, j) => {
    for (const a of c.rows) {
      const ident = `${c.platform}:${c.country}:${a.id}`;
      const clave = claveDe(c.platform, c.country, a);
      if (ids.has(ident)) {
        const existente = [...mapa.values()].find(
          (x) => x.platform === c.platform && x.country === c.country && x.ads.some((t) => t.id === a.id),
        );
        if (existente && !existente.cuts.includes(j)) existente.cuts.push(j);
        continue;
      }
      ids.add(ident);
      let g = mapa.get(clave);
      if (!g) {
        g = {
          platform: c.platform,
          country: c.country,
          cuts: [],
          ads: [],
          estado: "revisar",
          angulo: "Ficha pendiente",
          motivo: "Comprueba el producto y la pieza en la biblioteca.",
          prueba: "",
          visual: { nivel: "metadatos" },
        };
        mapa.set(clave, g);
      }
      g.ads.push(a);
      if (!g.cuts.includes(j)) g.cuts.push(j);
      const note = libro[ident] || (c.platform === "Meta" ? libro[a.id] : undefined) || {};
      for (const key of ["estado", "angulo", "motivo", "prueba"]) {
        if (key in note) g[key] = limpiar(note[key]);
      }
      if ("visual" in note) g.visual = visual(note.visual);
      if (note.ganador === true) g.ganador = true;
      else if (note.ganador === false) g.ganador = false;
      for (const key of ["por_que_ganador", "visto", "inferido"]) {
        const val = limpiar(note[key]);
        if (val) g[key] = val;
      }
      if (typeof note.versiones === "number" && Number.isInteger(note.versiones) && note.versiones > 0) g.versiones = note.versiones;
      if (typeof note.dias_desde_inicio === "number" && Number.isInteger(note.dias_desde_inicio) && note.dias_desde_inicio >= 0) {
        g.dias_desde_inicio = note.dias_desde_inicio;
      }
      if (Array.isArray(note.senales)) {
        const senales = note.senales.filter((x) => typeof x === "string" && limpiar(x)).map((x) => limpiar(x));
        if (senales.length) g.senales = senales;
      }
      if (!ESTADOS.has(g.estado)) throw new Error("Estado editorial inválido.");
    }
  });
  const orden = { probar: 0, revisar: 1, descartar: 2 };
  return [...mapa.values()].sort(
    (a, b) => orden[a.estado] - orden[b.estado] || Number(!a.ads[0].title) - Number(!b.ads[0].title) || b.ads.length - a.ads.length,
  );
}

/** @param {any[]} antes @param {any[]} despues */
export function comparar(antes, despues) {
  if (antes.length !== 1 || despues.length !== 1) throw new Error("Usa un solo corte por archivo.");
  const a = antes[0];
  const b = despues[0];
  if (CLAVES.some((k) => a[k] !== b[k]) || a.date >= b.date) {
    throw new Error("Usa filtros equivalentes y una fecha posterior.");
  }
  const x = new Map(a.rows.map((f) => [f.id, f.url]));
  const y = new Map(b.rows.map((f) => [f.id, f.url]));
  return {
    primera_observacion: [...y].filter(([k]) => !x.has(k)).map(([, url]) => url),
    ambos_cortes: [...y].filter(([k]) => x.has(k)).map(([, url]) => url),
    no_reaparecio: [...x].filter(([k]) => !y.has(k)).map(([, url]) => url),
  };
}

/** @param {any[]} cortes @param {string | null} [frecuencia] @param {number} [minDias] */
export function historial(cortes, frecuencia = null, minDias = 14) {
  if (frecuencia != null && !(frecuencia in FRECUENCIAS)) {
    throw new Error("Frecuencia no válida. Usa diario, interdiario o semanal.");
  }
  if (!(minDias >= 1)) throw new Error("min_dias debe ser positivo.");
  if (!cortes.length || cortes.some((c) => CLAVES.some((k) => c[k] !== cortes[0][k]))) {
    throw new Error("Todos los cortes deben compartir plataforma, país, consulta, estado y filtros.");
  }
  const ordenados = [...cortes].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  if (new Set(ordenados.map((c) => c.date)).size !== ordenados.length) throw new Error("Usa un solo corte por fecha.");
  const validos = ordenados.filter((c) => c.coverage === "consultado");
  if (!validos.length) throw new Error("Ningún corte tiene fichas consultadas.");
  const ads = new Map();
  for (const c of validos) {
    for (const a of c.rows) {
      let h = ads.get(a.id);
      if (!h) {
        h = { id: a.id, marca: a.brand, titulo: a.title, url: a.url, primera_observacion: c.date, observaciones: 0 };
        ads.set(a.id, h);
      }
      h.ultima_observacion = c.date;
      h.observaciones += 1;
    }
  }
  const fechas = validos.map((c) => c.date);
  for (const h of ads.values()) {
    h.dias_entre_observaciones = diasDesde(h.primera_observacion, h.ultima_observacion);
    h.en_ultimo_corte = h.ultima_observacion === fechas[fechas.length - 1];
  }
  const lista = [...ads.values()].sort(
    (a, b) =>
      Number(!a.en_ultimo_corte) - Number(!b.en_ultimo_corte) ||
      b.dias_entre_observaciones - a.dias_entre_observaciones ||
      (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  );
  const base = ordenados[0];
  const res = {
    plataforma: base.platform,
    pais: base.country,
    consulta: base.query,
    cortes: fechas,
    cortes_sin_datos: ordenados.filter((c) => c.coverage !== "consultado").map((c) => c.date),
    sostenidos: lista.filter((h) => h.en_ultimo_corte && h.dias_entre_observaciones >= minDias).map((h) => h.url),
    nuevos_en_ultimo_corte: lista.filter((h) => fechas.length > 1 && h.primera_observacion === fechas[fechas.length - 1]).map((h) => h.url),
    no_reaparecio: lista.filter((h) => !h.en_ultimo_corte).map((h) => h.url),
    anuncios: lista,
  };
  if (frecuencia) {
    const n = FRECUENCIAS[frecuencia];
    const saltos = [];
    for (let i = 1; i < fechas.length; i += 1) {
      if (diasDesde(fechas[i - 1], fechas[i]) > n) saltos.push([fechas[i - 1], fechas[i]]);
    }
    res.frecuencia = frecuencia;
    res.saltos = saltos;
    res.proximo_corte = sumarDias(fechas[fechas.length - 1], n);
  }
  return res;
}

/** @param {any[]} cortes @param {Record<string, any>} notas @param {string} plantilla */
export function informe(cortes, notas, plantilla) {
  if (new Set(cortes.map((c) => c.date)).size > 1) {
    throw new Error("Separa los cortes de fechas distintas. Usa comparar para el seguimiento.");
  }
  const datos = {
    cortes: cortes.map((c) => {
      const { rows, ...resto } = c;
      return { ...resto, n: rows.length };
    }),
    grupos: agrupar(cortes, notas),
  };
  const serial = JSON.stringify(datos).replaceAll("<", "\\u003c").replaceAll(">", "\\u003e");
  if (!plantilla.includes("__DATOS__")) throw new Error("La plantilla del informe no está completa.");
  return plantilla.replace("__DATOS__", serial);
}
