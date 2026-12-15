import { actualizarMinDias, borrarSerie, obtenerSerie } from "@/src/lib/datos";
import { exigir, fallo, idRuta, json, leerJson } from "@/src/lib/http";
import { validarMinDias } from "@/src/lib/registro.mjs";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string; serieId: string }> }) {
  const deny = await exigir(req);
  if (deny) return deny;
  try {
    const { id, serieId } = await ctx.params;
    if (!idRuta(id) || !idRuta(serieId) || !(await obtenerSerie(id, serieId))) return json({ error: "No encuentro esa serie." }, 404);
    const body = await leerJson(req);
    const validado = validarMinDias(body.min_dias ?? body.minDias);
    if (!validado.ok) return json({ error: validado.error }, 400);
    await actualizarMinDias(id, serieId, validado.valor);
    return json({ ok: true });
  } catch (e) {
    return fallo(e);
  }
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string; serieId: string }> }) {
  const deny = await exigir(req);
  if (deny) return deny;
  try {
    const { id, serieId } = await ctx.params;
    if (!idRuta(id) || !idRuta(serieId)) return json({ error: "No encuentro esa serie." }, 404);
    await borrarSerie(id, serieId);
    return json({ ok: true });
  } catch (e) {
    return fallo(e);
  }
}
