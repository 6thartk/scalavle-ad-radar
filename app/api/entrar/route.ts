import { cookies } from "next/headers";
import { leerTextoLimitado } from "@/src/lib/cuerpo.mjs";
import { COOKIE, MAX_AGE, cookieSeguro, expiraEn, firmar } from "@/src/lib/firma.mjs";
import { codigoCoincide, codigoConfigurado } from "@/src/lib/gate.mjs";
import { json } from "@/src/lib/http";
import { CLAVE_PUERTA, anotarFallo, bloqueado } from "@/src/lib/limite.mjs";
import { origenPermitido } from "@/src/lib/origen.mjs";
import { claveSesion } from "@/src/lib/sesion";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!origenPermitido(req.headers)) return json({ error: "El navegador no permitió esta acción." }, 403);
  if (!codigoConfigurado()) return json({ error: "El código de acceso todavía no está configurado." }, 503);
  if (bloqueado(CLAVE_PUERTA)) return json({ error: "Demasiados intentos. Espera unos minutos." }, 429);
  let codigo = "";
  try {
    const texto = await leerTextoLimitado(req, 2000);
    codigo = String((JSON.parse(texto) as { codigo?: string }).codigo ?? "");
  } catch {
    return json({ error: "No pude leer el código." }, 400);
  }
  if (!codigoCoincide(codigo)) {
    anotarFallo(CLAVE_PUERTA);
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
