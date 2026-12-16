import { actualizarReferencia, borrarReferencia } from "@/src/lib/datos";
import { exigir, fallo, idRuta, json } from "@/src/lib/http";
import { bytesDe, leerReferencia } from "@/src/lib/peticion";
import { validarReferencia } from "@/src/lib/referencia.mjs";

export const dynamic = "force-dynamic";

export async function PUT(req: Request, ctx: { params: Promise<{ id: string; refId: string }> }) {
  const deny = await exigir(req);
  if (deny) return deny;
  try {
    const { id, refId } = await ctx.params;
    if (!idRuta(id) || !idRuta(refId)) return json({ error: "No encuentro esa ficha." }, 404);
    const { input, archivo, quitar } = await leerReferencia(req);
    const validado = validarReferencia(input);
    if (!validado.ok) return json({ error: validado.error }, 400);
    const imagen = await bytesDe(archivo);
    await actualizarReferencia(id, refId, validado.valor, imagen, quitar && !imagen);
    return json({ ok: true, id: refId });
  } catch (e) {
    return fallo(e);
  }
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string; refId: string }> }) {
  const deny = await exigir(req);
  if (deny) return deny;
  try {
    const { id, refId } = await ctx.params;
    if (!idRuta(id) || !idRuta(refId)) return json({ error: "No encuentro esa ficha." }, 404);
    await borrarReferencia(id, refId);
    return json({ ok: true });
  } catch (e) {
    return fallo(e);
  }
}
