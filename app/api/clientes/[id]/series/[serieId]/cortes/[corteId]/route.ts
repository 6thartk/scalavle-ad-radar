import { borrarCorte, listarCortes, obtenerSerie } from "@/src/lib/datos";
import { exigir, fallo, idRuta, json } from "@/src/lib/http";
import { normalizar } from "@/src/lib/scout.mjs";

export const dynamic = "force-dynamic";

export async function GET(req: Request, ctx: { params: Promise<{ id: string; serieId: string; corteId: string }> }) {
  const deny = await exigir(req);
  if (deny) return deny;
  try {
    const { id, serieId, corteId } = await ctx.params;
    if (!idRuta(id) || !idRuta(serieId) || !idRuta(corteId)) return json({ error: "No encuentro ese corte." }, 404);
    const serie = await obtenerSerie(id, serieId);
    if (!serie) return json({ error: "No encuentro esa serie." }, 404);
    const corte = (await listarCortes(serieId)).find((c) => c.id === corteId);
    if (!corte) return json({ error: "No encuentro ese corte." }, 404);
    const crudo: Record<string, unknown> = {
      platform: serie.plataforma,
      country: serie.pais,
      query: serie.consulta,
      status: serie.status,
      filters: serie.filters,
      date: corte.fecha,
      coverage: corte.coverage,
      coverage_note: corte.coverage_note,
      ads: corte.anuncios.map((a) => ({
        id: a.ad_id,
        page_name: a.marca,
        ad_creative_link_title: a.titulo,
        ad_delivery_start_time: a.inicio || undefined,
        ad_snapshot_url: a.url,
      })),
    };
    if (corte.total_estimado != null) crudo.estimated_total_count = corte.total_estimado;
    normalizar(crudo);
    return new Response(JSON.stringify(crudo, null, 2), {
      headers: {
        "content-type": "application/json; charset=utf-8",
        "content-disposition": `attachment; filename="${corte.fecha}.json"`,
        "cache-control": "no-store",
      },
    });
  } catch (e) {
    return fallo(e);
  }
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string; serieId: string; corteId: string }> }) {
  const deny = await exigir(req);
  if (deny) return deny;
  try {
    const { id, serieId, corteId } = await ctx.params;
    if (!idRuta(id) || !idRuta(serieId) || !idRuta(corteId) || !(await obtenerSerie(id, serieId))) {
      return json({ error: "No encuentro ese corte." }, 404);
    }
    await borrarCorte(serieId, corteId);
    return json({ ok: true });
  } catch (e) {
    return fallo(e);
  }
}
