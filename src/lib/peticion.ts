import { leerBytesLimitados } from "./cuerpo.mjs";
import { ErrorDatos } from "./errores";
import { leerJson } from "./http";
import { validarImagen } from "./imagen.mjs";

export async function leerReferencia(req: Request) {
  const tipo = req.headers.get("content-type") || "";
  if (tipo.includes("multipart/form-data")) {
    let bytes: Uint8Array;
    try {
      bytes = await leerBytesLimitados(req, 2_200_000);
    } catch (error) {
      throw new ErrorDatos(error instanceof Error ? error.message : "La ficha es demasiado grande.");
    }
    const copia = new Request(req.url, { method: "POST", headers: req.headers, body: Buffer.from(bytes) });
    const form = await copia.formData();
    const archivo = form.get("captura");
    return {
      input: {
        anunciante: form.get("anunciante"),
        library_id: form.get("library_id"),
        pais: form.get("pais"),
        consulta: form.get("consulta"),
        fecha_inicio: form.get("fecha_inicio"),
        fecha_revision: form.get("fecha_revision"),
        formato: form.get("formato"),
        versiones: form.get("versiones"),
        hook: form.get("hook"),
        oferta: form.get("oferta"),
        cta: form.get("cta"),
        notas: form.get("notas"),
        visto: form.get("visto"),
        inferido: form.get("inferido"),
        nivel: form.get("nivel"),
        ganador: form.getAll("ganador").includes("true"),
        senales: form.getAll("senal"),
        por_que_texto: form.get("por_que_texto"),
      },
      archivo: archivo instanceof File && archivo.size > 0 ? archivo : null,
      quitar: form.get("quitar_captura") === "true",
    };
  }
  const body = await leerJson(req);
  return { input: body, archivo: null as File | null, quitar: body.quitar_captura === true };
}

export async function bytesDe(archivo: File | null) {
  if (!archivo) return null;
  if (archivo.size > 1_500_000) throw new ErrorDatos("La captura supera 1,5 MB.");
  const bytes = new Uint8Array(await archivo.arrayBuffer());
  const v = validarImagen(bytes);
  if (!v.ok) throw new ErrorDatos("error" in v ? v.error : "La captura no es válida.");
  return { bytes, mime: v.mime };
}
