const MAX = 1_500_000;

/** @param {Uint8Array} b */
export function mimeDe(b) {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (
    b.length >= 12 &&
    b[0] === 0x52 &&
    b[1] === 0x49 &&
    b[2] === 0x46 &&
    b[3] === 0x46 &&
    b[8] === 0x57 &&
    b[9] === 0x45 &&
    b[10] === 0x42 &&
    b[11] === 0x50
  ) {
    return "image/webp";
  }
  return "";
}

/**
 * @param {Uint8Array | null | undefined} bytes
 * @returns {{ ok: false, error: string } | { ok: true, mime: string }}
 */
export function validarImagen(bytes) {
  if (!bytes || !bytes.length) return { ok: false, error: "La captura está vacía." };
  if (bytes.length > MAX) return { ok: false, error: "La captura supera 1,5 MB." };
  const mime = mimeDe(bytes);
  if (!mime) return { ok: false, error: "La captura tiene que ser JPG, PNG o WebP." };
  return { ok: true, mime };
}

export const MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);
