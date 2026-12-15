import { fechaValida } from "./fechas.mjs";
import { enlace } from "./scout.mjs";
import { limpiar } from "./texto.mjs";

const PLATAFORMAS = ["Meta", "TikTok", "Pinterest", "YouTube"];

/**
 * @param {string} error
 * @returns {{ ok: false, error: string }}
 */
function fallo(error) {
  return { ok: false, error: String(error) };
}

/**
 * @template T
 * @param {T} valor
 * @returns {{ ok: true, valor: T }}
 */
function exito(valor) {
  return { ok: true, valor };
}

/**
 * @param {unknown} valor
 * @returns {{ ok: false, error: string } | { ok: true, lista: string[] }}
 */
export function listaPalabras(valor) {
  const bruto = Array.isArray(valor) ? valor.join(",") : String(valor ?? "");
  const vistas = [];
  const ya = new Set();
  for (const parte of bruto.split(/[,;\n]/)) {
    const p = limpiar(parte);
    if (!p) continue;
    const k = p.toLocaleLowerCase("es");
    if (ya.has(k)) continue;
    ya.add(k);
    if ([...p].length > 80) return fallo("Cada palabra puede tener hasta 80 caracteres.");
    vistas.push(p);
  }
  return { ok: true, lista: vistas };
}

/**
 * @param {Record<string, any>} input
 * @returns {{ ok: false, error: string } | { ok: true, valor: { nombre: string, instagram: string, facebook: string, queVende: string, palabras: string[] } }}
 */
export function validarCliente(input) {
  const nombre = limpiar(input.nombre);
  if (!nombre) return fallo("Indica el nombre del cliente.");
  if ([...nombre].length > 120) return fallo("El nombre es demasiado largo.");
  const instagram = limpiar(input.instagram);
  const facebook = limpiar(input.facebook);
  const queVende = limpiar(input.que_vende ?? input.queVende);
  if ([...instagram].length > 200 || [...facebook].length > 200) return fallo("La red social es demasiado larga.");
  if ([...queVende].length > 500) return fallo("Acorta la descripción de lo que vende.");
  const palabras = listaPalabras(input.palabras);
  if (!palabras.ok) return palabras;
  if (palabras.lista.length > 20) return fallo("Usa hasta 20 palabras clave en la ficha del cliente.");
  return exito({ nombre, instagram, facebook, queVende, palabras: palabras.lista });
}

/**
 * @param {Record<string, any>} input
 * @returns {{ ok: false, error: string } | { ok: true, valor: { pais: string, nombre: string, palabras: string[] } }}
 */
export function validarBusqueda(input) {
  const pais = limpiar(input.pais || "PE").toUpperCase();
  if (!/^[A-Z]{2}$/.test(pais)) return fallo("Indica un país en dos letras. Por defecto PE.");
  const nombre = limpiar(input.nombre) || "Búsqueda";
  if ([...nombre].length > 80) return fallo("Acorta el nombre de la búsqueda.");
  const palabras = listaPalabras(input.palabras);
  if (!palabras.ok) return palabras;
  if (!palabras.lista.length) return fallo("Añade al menos una palabra clave.");
  if (palabras.lista.length > 12) return fallo("Usa hasta 12 palabras por búsqueda.");
  return exito({ pais, nombre, palabras: palabras.lista });
}

/**
 * @param {Record<string, any>} input
 * @returns {{ ok: false, error: string } | { ok: true, valor: { nombre: string, consulta: string, pais: string, plataforma: string, minDias: number, filters: string, status: string, frecuencia: string } }}
 */
export function validarSerie(input) {
  const nombre = limpiar(input.nombre);
  const consulta = limpiar(input.consulta);
  const pais = limpiar(input.pais || "PE").toUpperCase();
  const plataforma = limpiar(input.plataforma || "Meta");
  if (!PLATAFORMAS.includes(plataforma)) return fallo("Plataforma no válida.");
  if (!nombre) return fallo("Ponle un nombre a la serie.");
  if (!consulta) return fallo("Indica el competidor o la palabra clave.");
  if (!/^[A-Z]{2}$/.test(pais)) return fallo("Indica un país en dos letras.");
  if ([...nombre].length > 120 || [...consulta].length > 80) return fallo("El nombre o la consulta son demasiado largos.");
  const minDias = Number(input.min_dias ?? input.minDias ?? 14);
  if (!Number.isInteger(minDias) || minDias < 1 || minDias > 3650) {
    return fallo("El mínimo de días tiene que ser un entero entre 1 y 3650.");
  }
  const filters = limpiar(input.filters) || "límite 25 · activos · orden de la biblioteca";
  if ([...filters].length > 200) return fallo("Acorta los filtros.");
  const status = limpiar(input.status) || "ACTIVE";
  if ([...status].length > 40) return fallo("Acorta el estado.");
  return exito({ nombre, consulta, pais, plataforma, minDias, filters, status, frecuencia: "semanal" });
}

/**
 * @param {unknown} valor
 * @returns {{ ok: false, error: string } | { ok: true, valor: number }}
 */
export function validarMinDias(valor) {
  const minDias = Number(valor);
  if (!Number.isInteger(minDias) || minDias < 1 || minDias > 3650) {
    return fallo("El mínimo de días tiene que ser un entero entre 1 y 3650.");
  }
  return exito(minDias);
}

/**
 * @param {Record<string, any>} input
 * @param {{ plataforma: string }} serie
 * @returns {{ ok: false, error: string } | { ok: true, valor: { fecha: string, coverage: string, total: number | null, nota: string, ads: { id: string, marca: string, titulo: string, url: string, inicio: string }[] } }}
 */
export function validarCorte(input, serie) {
  const fecha = limpiar(input.fecha);
  if (!fechaValida(fecha)) return fallo("Indica la fecha del corte.");
  const coverage = limpiar(input.coverage) || "consultado";
  if (!["consultado", "pendiente", "sin cobertura"].includes(coverage)) {
    return fallo("Cobertura no válida. Usa consultado, pendiente o sin cobertura.");
  }
  let total = input.total_estimado ?? input.total;
  if (total === "" || total == null) total = null;
  else {
    total = Number(total);
    if (!Number.isInteger(total) || total < 0 || total > 10_000_000) {
      return fallo("El total estimado tiene que ser un entero de 0 en adelante.");
    }
  }
  const nota = limpiar(input.coverage_note ?? input.nota);
  if ([...nota].length > 300) return fallo("Acorta la nota del corte.");
  let adsIn = Array.isArray(input.anuncios) ? input.anuncios : [];
  if (coverage !== "consultado") {
    if (adsIn.some((a) => limpiar(a?.id || a?.ad_id))) {
      return fallo("Un corte pendiente o sin cobertura no lleva fichas.");
    }
    adsIn = [];
  }
  if (adsIn.length > 25) return fallo("Anota hasta 25 fichas por corte.");
  const ads = [];
  const ids = new Set();
  for (const bruto of adsIn) {
    const id = limpiar(bruto?.id ?? bruto?.ad_id);
    const marca = limpiar(bruto?.marca ?? bruto?.page_name);
    const titulo = limpiar(bruto?.titulo ?? bruto?.title);
    if (!id && !marca && !titulo) continue;
    if (!id) return fallo("Cada ficha anotada necesita un ID.");
    if (!marca) return fallo("Cada ficha anotada necesita el anunciante.");
    if ([...titulo].length > 400 || [...marca].length > 160) return fallo("Una ficha tiene un texto demasiado largo.");
    if (ids.has(id)) return fallo("Hay un ID repetido en el corte.");
    ids.add(id);
    let url = "";
    if (serie.plataforma === "Meta") {
      if (!/^\d{6,32}$/.test(id)) return fallo("En Meta el ID de la biblioteca es numérico.");
      url = enlace(`https://www.facebook.com/ads/library/?id=${id}`, "Meta");
    } else {
      try {
        url = enlace(limpiar(bruto.url), serie.plataforma);
      } catch (e) {
        return fallo(e instanceof Error ? e.message : "El enlace de la ficha no es válido.");
      }
    }
    const inicio = limpiar(bruto.inicio ?? bruto.start);
    if (inicio && !fechaValida(inicio)) return fallo("La fecha de inicio de una ficha no es válida.");
    ads.push({ id, marca, titulo, url, inicio });
  }
  if (coverage === "consultado" && total == null && ads.length === 0) {
    return fallo("Anota el total estimado o al menos una ficha. Si no pudiste consultar, marca el corte como pendiente.");
  }
  return exito({ fecha, coverage, total, nota, ads });
}
