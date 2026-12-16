import { crearCorte, obtenerSerie } from "@/src/lib/datos";
import { exigir, fallo, idRuta, json, leerJson } from "@/src/lib/http";
import { validarCorte } from "@/src/lib/registro.mjs";

export const dynamic = "force-dynamic";

export async function POST(req: Request, ctx: { params: Promise<{ id: string; serieId: string }> }) {
  const deny = await exigir(req);
  if (deny) return deny;
  try {
    const { id, serieId } = await ctx.params;
    if (!idRuta(id) || !idRuta(serieId)) return json({ error: "No encuentro esa serie." }, 404);
    const serie = await obtenerSerie(id, serieId);
    if (!serie) return json({ error: "No encuentro esa serie." }, 404);
    const validado = validarCorte(await leerJson(req), { plataforma: serie.plataforma });
    if (!validado.ok) return json({ error: validado.error }, 400);
    return json({ ok: true, id: await crearCorte(serieId, validado.valor) });
  } catch (e) {
    return fallo(e);
  }
}
