import { obtenerCliente } from "@/src/lib/datos";
import { validarPedido } from "@/src/lib/bot.mjs";
import { exigir, fallo, idRuta, json, leerJson } from "@/src/lib/http";
import { crearTrabajo } from "@/src/lib/trabajos";

export const dynamic = "force-dynamic";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const deny = await exigir(req);
  if (deny) return deny;
  try {
    const { id } = await ctx.params;
    if (!idRuta(id) || !(await obtenerCliente(id))) return json({ error: "No encuentro ese cliente." }, 404);
    const validado = validarPedido(await leerJson(req));
    if (!validado.ok) return json({ error: validado.error }, 400);
    const trabajo = await crearTrabajo(id, validado.valor);
    return json({ ok: true, id: trabajo?.id, estado: trabajo?.estado, error: trabajo?.error || "" });
  } catch (e) {
    return fallo(e);
  }
}
