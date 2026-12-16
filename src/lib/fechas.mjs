/** @param {string} iso */
export function fechaValida(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || "")) return false;
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

/** @param {Date} [now] */
export function hoyLima(now = new Date()) {
  return new Date(now.getTime() - 5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/** @param {string} inicio @param {string} hoy */
export function diasDesde(inicio, hoy) {
  if (!fechaValida(inicio) || !fechaValida(hoy)) return null;
  const ms = Date.parse(`${hoy}T00:00:00Z`) - Date.parse(`${inicio}T00:00:00Z`);
  return Math.round(ms / 86400000);
}

/** @param {string} iso @param {number} n */
export function sumarDias(iso, n) {
  return new Date(Date.parse(`${iso}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
}

/** @param {string} iso */
export function mostrarFecha(iso) {
  if (!fechaValida(iso)) return iso ? String(iso) : "Sin fecha";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

/**
 * Fecha de Lima para un instante Unix o una fecha ISO. Misma regla que scripts/scout.py.
 * @param {unknown} s
 */
export function fecha(s) {
  if (s == null || s === "") return "";
  if (typeof s === "number" || /^\d{9,10}$/.test(String(s))) {
    const sec = Math.trunc(Number(s));
    if (!Number.isFinite(sec)) throw new Error("Fecha no válida.");
    return new Date(sec * 1000 - 5 * 3600 * 1000).toISOString().slice(0, 10);
  }
  const iso = String(s).slice(0, 10);
  if (!fechaValida(iso)) throw new Error("Fecha no válida.");
  return iso;
}
