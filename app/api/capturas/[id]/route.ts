import { NextResponse } from "next/server";
import { obtenerCaptura } from "@/src/lib/datos";
import { exigir, idRuta, json } from "@/src/lib/http";
import { MIMES } from "@/src/lib/imagen.mjs";

export const dynamic = "force-dynamic";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const deny = await exigir(req);
  if (deny) return deny;
  const { id } = await ctx.params;
  if (!idRuta(id)) return json({ error: "No hay captura." }, 404);
  const captura = await obtenerCaptura(id);
  if (!captura || !MIMES.has(captura.mime)) return json({ error: "No hay captura." }, 404);
  return new NextResponse(Buffer.from(captura.bytes), {
    headers: {
      "content-type": captura.mime,
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
      "content-disposition": "inline",
    },
  });
}
