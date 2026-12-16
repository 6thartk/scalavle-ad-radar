import { tokenBotCoincide } from "@/src/lib/bot.mjs";
import { validarCierre, validarHallazgos, validarResumen } from "@/src/lib/bot.mjs";
import { fallo, idRuta, json, leerJson } from "@/src/lib/http";
import { cerrarTrabajo, guardarHallazgos, guardarReferenciasBot, guardarResumen, marcarEnProceso } from "@/src/lib/trabajos";

export const dynamic = "force-dynamic";

function valorOError<T>(resultado: { ok: boolean }): { ok: true; valor: T } | { ok: false; error: string } {
  const caja = resultado as { ok: boolean; error?: string; valor?: T };
  if (caja.ok && "valor" in caja) return { ok: true, valor: caja.valor as T };
  return { ok: false, error: caja.error || "Revisa los datos." };
}

function exigirBot(req: Request) {
  if (!tokenBotCoincide(req.headers.get("authorization"))) {
    return json({ error: "Token del bot no válido." }, 401);
  }
  return null;
}

export async function POST(req: Request, ctx: { params: Promise<{ id: string; accion: string }> }) {
  const deny = exigirBot(req);
  if (deny) return deny;
  try {
    const { id, accion } = await ctx.params;
    if (!idRuta(id)) return json({ error: "No encuentro ese análisis." }, 404);
    if (accion === "estado") {
      const cuerpo = await leerJson(req);
      if (cuerpo.estado !== "en_proceso") return json({ error: "Esta ruta solo admite estado en_proceso." }, 400);
      const trabajo = await marcarEnProceso(id);
      return json({ ok: true, estado: trabajo?.estado });
    }
    if (accion === "resumen") {
      const validado = valorOError<Parameters<typeof guardarResumen>[1]>(validarResumen(await leerJson(req)));
      if (!validado.ok) return json({ error: validado.error }, 400);
      const trabajo = await guardarResumen(id, validado.valor);
      return json({ ok: true, estado: trabajo?.estado });
    }
    if (accion === "referencias") {
      const cuerpo = await leerJson(req);
      const anuncios = Array.isArray(cuerpo.anuncios) ? (cuerpo.anuncios as Record<string, unknown>[]) : null;
      if (!anuncios) return json({ error: "Incluye la lista anuncios." }, 400);
      const resultado = await guardarReferenciasBot(id, anuncios);
      return json({ ok: true, ...resultado });
    }
    if (accion === "hallazgos") {
      const validado = valorOError<Parameters<typeof guardarHallazgos>[1]>(validarHallazgos(await leerJson(req)));
      if (!validado.ok) return json({ error: validado.error }, 400);
      const trabajo = await guardarHallazgos(id, validado.valor);
      return json({ ok: true, estado: trabajo?.estado });
    }
    if (accion === "cerrar") {
      const validado = valorOError<Parameters<typeof cerrarTrabajo>[1]>(validarCierre(await leerJson(req)));
      if (!validado.ok) return json({ error: validado.error }, 400);
      const trabajo = await cerrarTrabajo(id, validado.valor);
      return json({ ok: true, estado: trabajo?.estado });
    }
    return json({ error: "No existe esa acción." }, 404);
  } catch (e) {
    return fallo(e);
  }
}
