/**
 * Lee el cuerpo contando bytes. Un Content-Length ausente o menor que el cuerpo
 * no abre el límite: se corta al superar maxBytes.
 * @param {Request} req
 * @param {number} maxBytes
 */
export async function leerBytesLimitados(req, maxBytes) {
  const declarado = req.headers.get("content-length");
  if (declarado !== null && declarado !== "") {
    if (!/^\d+$/.test(declarado) || Number(declarado) > maxBytes) {
      throw new Error("El envío es demasiado grande.");
    }
  }
  if (!req.body) return new Uint8Array();
  const reader = req.body.getReader();
  const partes = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => undefined);
        throw new Error("El envío es demasiado grande.");
      }
      partes.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const parte of partes) {
    out.set(parte, offset);
    offset += parte.byteLength;
  }
  return out;
}

/** @param {Request} req @param {number} maxBytes */
export async function leerTextoLimitado(req, maxBytes) {
  return new TextDecoder().decode(await leerBytesLimitados(req, maxBytes));
}
