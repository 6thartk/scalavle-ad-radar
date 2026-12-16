/** @param {unknown} s */
export function limpiar(s) {
  return String(s ?? "")
    .normalize("NFC")
    .split(/\s+/)
    .filter(Boolean)
    .join(" ");
}

/** @param {string} nombre */
export function slug(nombre) {
  const s = limpiar(nombre)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return s.slice(0, 40) || "cliente";
}

/** @param {unknown} s */
export function escapar(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[c]);
}

/** @param {unknown} valor @param {number} max */
export function medir(valor, max) {
  const s = limpiar(valor);
  return { valor: s, largo: [...s].length > max };
}
