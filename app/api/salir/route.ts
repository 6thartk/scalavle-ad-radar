import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { COOKIE, cookieSeguro } from "@/src/lib/firma.mjs";
import { json } from "@/src/lib/http";
import { origenPermitido } from "@/src/lib/origen.mjs";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!origenPermitido(req.headers)) return json({ error: "El navegador no permitió esta acción." }, 403);
  const jar = await cookies();
  jar.set(COOKIE, "", { httpOnly: true, sameSite: "lax", secure: cookieSeguro(req), path: "/", maxAge: 0 });
  return new NextResponse(null, { status: 303, headers: { location: "/entrar" } });
}
