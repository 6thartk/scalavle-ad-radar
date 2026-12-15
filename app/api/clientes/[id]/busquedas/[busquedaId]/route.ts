import { borrarBusqueda } from "@/src/lib/datos";
import { exigir, fallo, idRuta, json } from "@/src/lib/http";

export const dynamic = "force-dynamic";

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string; busquedaId: string }> }) {
  const deny = await exigir(req);
  if (deny) return deny;
  try {
    const { id, busquedaId } = await ctx.params;
    if (!idRuta(id) || !idRuta(busquedaId)) return json({ error: "No encuentro esa búsqueda." }, 404);
    await borrarBusqueda(id, busquedaId);
    return json({ ok: true });
  } catch (e) {
    return fallo(e);
  }
}
