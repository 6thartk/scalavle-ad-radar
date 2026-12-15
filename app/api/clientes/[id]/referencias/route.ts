import { crearReferencia, obtenerCliente } from "@/src/lib/datos";
import { exigir, fallo, idRuta, json } from "@/src/lib/http";
import { bytesDe, leerReferencia } from "@/src/lib/peticion";
import { validarReferencia } from "@/src/lib/referencia.mjs";

export const dynamic = "force-dynamic";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const deny = await exigir(req);
  if (deny) return deny;
  try {
    const { id } = await ctx.params;
    if (!idRuta(id) || !(await obtenerCliente(id))) return json({ error: "No encuentro ese cliente." }, 404);
    const { input, archivo } = await leerReferencia(req);
    const validado = validarReferencia(input);
    if (!validado.ok) return json({ error: validado.error }, 400);
    const imagen = await bytesDe(archivo);
    return json({ ok: true, id: await crearReferencia(id, validado.valor, imagen) });
  } catch (e) {
    return fallo(e);
  }
}
