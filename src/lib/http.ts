import { NextResponse } from "next/server";
import { ErrorDatos, logSafe, traducirError } from "./errores";
import { origenPermitido } from "./origen.mjs";
import { sesionValida } from "./sesion";

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "cache-control": "no-store" } });
}

export async function exigir(req: Request) {
  if (!(await sesionValida())) return json({ error: "Hace falta el código de acceso." }, 401);
  if (req.method !== "GET" && req.method !== "HEAD" && !origenPermitido(req.headers)) {
    return json({ error: "El navegador no permitió esta acción." }, 403);
  }
  return null;
}

export function fallo(e: unknown) {
  const unico = traducirError(e);
  if (unico) return json({ error: unico }, 400);
  if (e instanceof ErrorDatos) return json({ error: e.message }, 400);
  logSafe(e);
  return json({ error: "No se pudo completar la operación." }, 500);
}

export async function leerJson(req: Request) {
  const n = Number(req.headers.get("content-length") || 0);
  if (n > 1_000_000) throw new ErrorDatos("El envío es demasiado grande.");
  const texto = await req.text();
  if (texto.length > 1_000_000) throw new ErrorDatos("El envío es demasiado grande.");
  try {
    return JSON.parse(texto) as Record<string, unknown>;
  } catch {
    throw new ErrorDatos("No pude leer los datos.");
  }
}

export function idRuta(id: string) {
  return /^[A-Za-z0-9-]{1,80}$/.test(id);
}
