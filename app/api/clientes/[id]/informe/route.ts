import { listarReferencias, obtenerCliente } from "@/src/lib/datos";
import { muestraYNotas } from "@/src/lib/exportar.mjs";
import { hoyLima } from "@/src/lib/fechas.mjs";
import { exigir, fallo, idRuta } from "@/src/lib/http";
import { PLANTILLA_INFORME } from "@/src/lib/plantilla-informe";
import { informe, normalizar } from "@/src/lib/scout.mjs";
import { escapar } from "@/src/lib/texto.mjs";

export const dynamic = "force-dynamic";

function html(titulo: string, cuerpo: string, volver: string) {
  return `<!DOCTYPE html><html lang="es"><meta charset="utf-8"><title>${escapar(titulo)}</title><body style="font-family:system-ui;padding:32px;color:#101d35"><h1>${escapar(titulo)}</h1><p>${escapar(cuerpo)}</p><p><a href="${escapar(volver)}">Volver</a></p></body></html>`;
}

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const deny = await exigir(req);
  if (deny) return deny;
  try {
    const { id } = await ctx.params;
    if (!idRuta(id) || !(await obtenerCliente(id))) {
      return new Response(html("Sin cliente", "No encuentro ese cliente.", "/"), { headers: { "content-type": "text/html; charset=utf-8" } });
    }
    const volver = `/clientes/${id}/referencias`;
    const { muestra, notas } = muestraYNotas(await listarReferencias(id), hoyLima());
    if (!muestra.length) {
      return new Response(html("Sin fichas", "Todavía no hay referencias para armar el informe.", volver), {
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
      });
    }
    const pagina = informe(normalizar(muestra), notas, PLANTILLA_INFORME).replace(
      "<body>",
      `<body><p style="margin:0;padding:12px 24px;background:#07142e;font-family:system-ui"><a style="color:#8cdaff" href="/clientes/${id}/referencias">Volver a los anuncios ganadores</a></p>`,
    );
    return new Response(pagina, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
  } catch (e) {
    return fallo(e);
  }
}
