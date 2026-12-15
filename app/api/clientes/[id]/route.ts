import { actualizarCliente, borrarCliente, obtenerCliente } from "@/src/lib/datos";
import { exigir, fallo, idRuta, json, leerJson } from "@/src/lib/http";
import { validarCliente } from "@/src/lib/registro.mjs";

export const dynamic = "force-dynamic";

export async function PUT(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const deny = await exigir(req);
  if (deny) return deny;
  try {
    const { id } = await ctx.params;
    if (!idRuta(id) || !(await obtenerCliente(id))) return json({ error: "No encuentro ese cliente." }, 404);
    const validado = validarCliente(await leerJson(req));
    if (!validado.ok) return json({ error: validado.error }, 400);
    await actualizarCliente(id, validado.valor);
    return json({ ok: true, id });
  } catch (e) {
    return fallo(e);
  }
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const deny = await exigir(req);
  if (deny) return deny;
  try {
    const { id } = await ctx.params;
    if (!idRuta(id)) return json({ error: "No encuentro ese cliente." }, 404);
    await borrarCliente(id);
    return json({ ok: true });
  } catch (e) {
    return fallo(e);
  }
}
