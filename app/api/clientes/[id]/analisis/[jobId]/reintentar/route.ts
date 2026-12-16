import { exigir, fallo, idRuta, json } from "@/src/lib/http";
import { reintentarTrabajo } from "@/src/lib/trabajos";

export const dynamic = "force-dynamic";

export async function POST(req: Request, ctx: { params: Promise<{ id: string; jobId: string }> }) {
  const deny = await exigir(req);
  if (deny) return deny;
  try {
    const { id, jobId } = await ctx.params;
    if (!idRuta(id) || !idRuta(jobId)) return json({ error: "No encuentro ese análisis." }, 404);
    const trabajo = await reintentarTrabajo(id, jobId);
    return json({ ok: true, id: trabajo?.id, estado: trabajo?.estado, error: trabajo?.error || "" });
  } catch (e) {
    return fallo(e);
  }
}
