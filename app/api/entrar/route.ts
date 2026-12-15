import { cookies } from "next/headers";
import { COOKIE, MAX_AGE, cookieSeguro, expiraEn, firmar } from "@/src/lib/firma.mjs";
import { codigoCoincide, codigoConfigurado } from "@/src/lib/gate.mjs";
import { json } from "@/src/lib/http";
import { anotarFallo, bloqueado } from "@/src/lib/limite.mjs";
import { origenPermitido } from "@/src/lib/origen.mjs";
import { claveSesion } from "@/src/lib/sesion";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!origenPermitido(req.headers)) return json({ error: "El navegador no permitió esta acción." }, 403);
  if (!codigoConfigurado()) return json({ error: "El código de acceso todavía no está configurado." }, 503);
  const ip = (req.headers.get("x-forwarded-for") || "local").split(",")[0].trim().slice(0, 64);
  if (bloqueado(ip)) return json({ error: "Demasiados intentos. Espera unos minutos." }, 429);
  let codigo = "";
  try {
    const texto = await req.text();
    if (texto.length > 2000) return json({ error: "No pude leer el código." }, 400);
    codigo = String((JSON.parse(texto) as { codigo?: string }).codigo ?? "");
  } catch {
    return json({ error: "No pude leer el código." }, 400);
  }
  if (!codigoCoincide(codigo)) {
    anotarFallo(ip);
    return json({ error: "Código incorrecto." }, 401);
  }
  const jar = await cookies();
  jar.set(COOKIE, firmar(expiraEn(), await claveSesion()), {
    httpOnly: true,
    sameSite: "lax",
    secure: cookieSeguro(req),
    path: "/",
    maxAge: MAX_AGE,
  });
  return json({ ok: true });
}
