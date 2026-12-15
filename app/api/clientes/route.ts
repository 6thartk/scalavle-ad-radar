import { crearCliente } from "@/src/lib/datos";
import { fallo, exigir, json, leerJson } from "@/src/lib/http";
import { validarCliente } from "@/src/lib/registro.mjs";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const deny = await exigir(req);
  if (deny) return deny;
  try {
    const validado = validarCliente(await leerJson(req));
    if (!validado.ok) return json({ error: validado.error }, 400);
    const id = await crearCliente(validado.valor);
    return json({ ok: true, id });
  } catch (e) {
    return fallo(e);
  }
}
