import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sql } from "./db";
import { COOKIE, leerFirma, nuevoSecreto } from "./firma.mjs";

export async function claveSesion() {
  const rows = await sql<{ value: string }>("select value from app_runtime where name = $1", ["session_key"]);
  if (rows[0]?.value) return rows[0].value;
  const value = nuevoSecreto();
  await sql("insert into app_runtime (name, value) values ($1, $2) on conflict (name) do nothing", ["session_key", value]);
  const again = await sql<{ value: string }>("select value from app_runtime where name = $1", ["session_key"]);
  if (!again[0]?.value) throw new Error("No se pudo preparar la sesión.");
  return again[0].value;
}

export async function sesionValida() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value ?? "";
  if (!token) return false;
  try {
    return leerFirma(token, await claveSesion());
  } catch {
    return false;
  }
}

export async function exigirPagina() {
  if (!(await sesionValida())) redirect("/entrar");
}
