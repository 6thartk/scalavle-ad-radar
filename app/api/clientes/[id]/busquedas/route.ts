import { crearBusqueda, obtenerCliente } from "@/src/lib/datos";
import { exigir, fallo, idRuta, json, leerJson } from "@/src/lib/http";
import { validarBusqueda } from "@/src/lib/registro.mjs";

export const dynamic = "force-dynamic";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const deny = await exigir(req);
  if (deny) return deny;
  try {
    const { id } = await ctx.params;
    if (!idRuta(id) || !(await obtenerCliente(id))) return json({ error: "No encuentro ese cliente." }, 404);
    const validado = validarBusqueda(await leerJson(req));
    if (!validado.ok) return json({ error: validado.error }, 400);
    return json({ ok: true, id: await crearBusqueda(id, validado.valor) });
  } catch (e) {
    return fallo(e);
  }
}
