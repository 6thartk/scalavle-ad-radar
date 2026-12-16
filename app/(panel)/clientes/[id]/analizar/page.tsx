import { notFound } from "next/navigation";
import { obtenerCliente } from "@/src/lib/datos";
import { enlaceMarcaValido } from "@/src/lib/bot.mjs";
import { enlaceRed } from "@/src/lib/enlaces.mjs";
import { exigirPagina } from "@/src/lib/sesion";
import { tituloCliente } from "@/src/lib/titulo";
import { configuracionAnalisis } from "@/src/lib/config.mjs";
import { listarTrabajos } from "@/src/lib/trabajos";
import { FormAnalisis, Reintentar } from "@/src/ui/FormAnalisis";
import { Subnav } from "@/src/ui/Subnav";

const ESTADO: Record<string, string> = {
  pendiente: "Pendiente",
  en_proceso: "En proceso",
  listo: "Listo",
  fallido: "Fallido",
};

export function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return params.then(({ id }) => tituloCliente(id, "Analizar marca"));
}

export default async function AnalizarPage({ params }: { params: Promise<{ id: string }> }) {
  await exigirPagina();
  const { id } = await params;
  const cliente = await obtenerCliente(id);
  if (!cliente) notFound();
  const trabajos = await listarTrabajos(id);
  const enlaceInicial = enlaceRed(cliente.instagram, "instagram") || enlaceRed(cliente.facebook, "facebook") || "";
  return (
    <div className="contenido">
      <Subnav id={id} activo="analizar" />
      <h1>Analizar {cliente.nombre}</h1>
      <p className="lead">Pega el Instagram o Facebook de la marca. El bot investiga y devuelve el resumen, los conteos y los anuncios ganadores de otras referencias que encuentre.</p>
      <FormAnalisis clienteId={id} enlaceInicial={enlaceInicial} configurado={configuracionAnalisis() !== null} />
      {trabajos.length === 0 ? <p className="vacio">Todavía no hay análisis.</p> : null}
      <div className="grid">
        {trabajos.map((t) => (
          <article key={t.id} className="ficha">
            <div className="meta">
              <span className={t.estado === "listo" ? "tag ok" : t.estado === "fallido" ? "tag" : "tag ganador"}>{ESTADO[t.estado] || t.estado}</span>
              <span className="tag">{t.pais}</span>
              {t.estado === "fallido" ? <Reintentar clienteId={id} jobId={t.id} /> : null}
            </div>
            <h2>{enlaceMarcaValido(t.enlace_marca) ? <a href={enlaceMarcaValido(t.enlace_marca)} target="_blank" rel="noopener noreferrer">{t.enlace_marca.replace(/^https:\/\//, "")}</a> : t.enlace_marca}</h2>
            <p className="ayuda">Creado {t.creado.replace("T", " ").slice(0, 16)} · actualizado {t.actualizado.replace("T", " ").slice(0, 16)}</p>
            {t.notas ? <p>{t.notas}</p> : null}
            {t.error ? <p className="error">{t.error}</p> : null}
            {t.resumen ? <p>{t.resumen}</p> : null}
            {t.palabras.length ? <p className="ayuda">Palabras: {t.palabras.join(" · ")}</p> : null}
            {Object.keys(t.conteos).length ? (
              <ul className="lista-simple">
                {Object.entries(t.conteos).map(([k, n]) => <li key={k}>{k}: {n}</li>)}
              </ul>
            ) : null}
            {t.patrones.map((p) => <p key={p.titulo}><b>{p.titulo}. </b>{p.detalle}</p>)}
            {t.pruebas.map((p) => <p key={p.variante}><b>Prueba. </b>{p.control} frente a {p.variante}. Indicador: {p.indicador}.</p>)}
          </article>
        ))}
      </div>
    </div>
  );
}
