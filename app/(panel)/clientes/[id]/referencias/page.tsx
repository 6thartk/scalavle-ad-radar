import { notFound } from "next/navigation";
import { listarReferencias, obtenerCliente } from "@/src/lib/datos";
import { tituloCliente } from "@/src/lib/titulo";
import { diasDesde, hoyLima, mostrarFecha } from "@/src/lib/fechas.mjs";
import { motivoVisible } from "@/src/lib/referencia.mjs";
import { exigirPagina } from "@/src/lib/sesion";
import { Borrar } from "@/src/ui/Borrar";
import { FormReferencia } from "@/src/ui/FormReferencia";
import { Subnav } from "@/src/ui/Subnav";

const NIVEL: Record<string, string> = {
  video: "Video visto",
  imagen: "Imagen vista",
  "primer cuadro": "Primer cuadro visto",
  metadatos: "Solo metadatos",
};

export function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return params.then(({ id }) => tituloCliente(id, "Anuncios ganadores"));
}

export default async function ReferenciasPage({ params }: { params: Promise<{ id: string }> }) {
  await exigirPagina();
  const { id } = await params;
  const cliente = await obtenerCliente(id);
  if (!cliente) notFound();
  const hoy = hoyLima();
  const refs = await listarReferencias(id);
  const ganadores = refs.filter((r) => r.ganador);
  const otras = refs.filter((r) => !r.ganador);
  return (
    <div className="contenido">
      <Subnav id={id} activo="referencias" />
      <h1>Anuncios ganadores de {cliente.nombre}</h1>
      <p className="lead">Fichas de otras marcas. Un anuncio ganador, aquí, es una referencia marcada por señales públicas: días desde el inicio en la ficha, versiones, copias, oferta o formato repetidos. No estima ventas, gasto ni permanencia de la pauta.</p>
      <p className="acciones">
        <a href={`/api/clientes/${id}/muestra`}>Descargar muestra JSON</a>
        <a href={`/api/clientes/${id}/notas`}>Descargar notas JSON</a>
        <a href={`/api/clientes/${id}/informe`} target="_blank" rel="noopener noreferrer">Abrir informe HTML</a>
      </p>
      <Grupo titulo="Anuncios ganadores" refs={ganadores} hoy={hoy} clienteId={id} sugerencias={cliente.palabras} vacio="Todavía no hay anuncios ganadores. Registra una ficha después de abrir la biblioteca." />
      {otras.length ? <Grupo titulo="Fichas sin marca de ganador" refs={otras} hoy={hoy} clienteId={id} sugerencias={cliente.palabras} vacio="" /> : null}
      <details className="panel" open={refs.length === 0}>
        <summary>Registrar anuncio ganador</summary>
        <FormReferencia clienteId={id} hoy={hoy} sugerencias={cliente.palabras} />
      </details>
    </div>
  );
}

function Grupo({
  titulo, refs, hoy, clienteId, sugerencias, vacio,
}: {
  titulo: string;
  refs: Awaited<ReturnType<typeof listarReferencias>>;
  hoy: string;
  clienteId: string;
  sugerencias: string[];
  vacio: string;
}) {
  return (
    <section>
      <h2>{titulo}</h2>
      {refs.length === 0 && vacio ? <p className="vacio">{vacio}</p> : null}
      <div className="grid">
        {refs.map((r) => {
          const href = /^\d{6,32}$/.test(r.library_id) ? `https://www.facebook.com/ads/library/?id=${r.library_id}` : "";
          const dias = r.fecha_inicio ? diasDesde(r.fecha_inicio, hoy) : null;
          const motivo = motivoVisible(r, hoy);
          return (
            <article key={r.id} className="ficha">
              <div className="meta">
                {r.ganador ? <span className="tag ganador">Anuncio ganador</span> : <span className="tag">Sin marca</span>}
                <span className="tag">{NIVEL[r.nivel] || r.nivel}</span>
                {r.origen === "ejemplo" ? <span className="tag">Ejemplo</span> : null}
              </div>
              <h2>{r.anunciante}</h2>
              <p className="porque"><b>{r.ganador ? "Por qué es ganador. " : "Por qué se registró. "}</b>{motivo}</p>
              {dias != null ? <p className="chip">{dias < 0 ? "La fecha de inicio es posterior a hoy." : `${dias} ${dias === 1 ? "día" : "días"} desde el inicio en la ficha (${mostrarFecha(r.fecha_inicio)}). Calculado. No comprueba pauta continua ni estima ventas.`}</p> : null}
              <p className="ayuda">{r.oferta ? `Oferta: ${r.oferta}. ` : ""}{r.versiones} {r.versiones === 1 ? "versión" : "versiones"}.{r.consulta ? ` Búsqueda: ${r.consulta}.` : ""}</p>
              {r.visto ? <p><b>Visto. </b>{r.visto}</p> : null}
              {r.inferido ? <p><b>Inferido. </b>{r.inferido}</p> : null}
              {r.notas ? <p>{r.notas}</p> : null}
              <p className="acciones">
                {href ? <a href={href} target="_blank" rel="noopener noreferrer">Ver ficha {r.library_id}</a> : null}
                <Borrar url={`/api/clientes/${clienteId}/referencias/${r.id}`} confirmar="¿Eliminar esta ficha?" />
              </p>
              {r.tiene_captura && /^[A-Za-z0-9-]{1,80}$/.test(r.id) ? <img className="mini" alt={`Captura de ${r.anunciante}`} src={`/api/capturas/${r.id}`} /> : null}
              <details>
                <summary>Editar</summary>
                <FormReferencia clienteId={clienteId} hoy={hoy} sugerencias={sugerencias} inicial={r} />
              </details>
            </article>
          );
        })}
      </div>
    </section>
  );
}
