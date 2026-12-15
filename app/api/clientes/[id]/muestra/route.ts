import { listarReferencias, obtenerCliente } from "@/src/lib/datos";
import { hoyLima } from "@/src/lib/fechas.mjs";
import { exigir, fallo, idRuta, json } from "@/src/lib/http";
import { muestraYNotas } from "@/src/lib/exportar.mjs";
import { slug } from "@/src/lib/texto.mjs";

export const dynamic = "force-dynamic";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const deny = await exigir(req);
  if (deny) return deny;
  try {
    const { id } = await ctx.params;
    const cliente = idRuta(id) ? await obtenerCliente(id) : null;
    if (!cliente) return json({ error: "No encuentro ese cliente." }, 404);
    const { muestra } = muestraYNotas(await listarReferencias(id), hoyLima());
    return new Response(JSON.stringify(muestra, null, 2), {
      headers: {
        "content-type": "application/json; charset=utf-8",
        "content-disposition": `attachment; filename="muestra-${slug(cliente.nombre)}.json"`,
        "cache-control": "no-store",
      },
    });
  } catch (e) {
    return fallo(e);
  }
}
