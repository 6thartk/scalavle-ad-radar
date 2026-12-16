import { notFound } from "next/navigation";
import { listarBusquedas, obtenerCliente } from "@/src/lib/datos";
import { tituloCliente } from "@/src/lib/titulo";
import { enlaces } from "@/src/lib/enlaces.mjs";
import { exigirPagina } from "@/src/lib/sesion";
import { ArmarBusqueda } from "@/src/ui/ArmarBusqueda";
import { Borrar } from "@/src/ui/Borrar";
import { Subnav } from "@/src/ui/Subnav";

export function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return params.then(({ id }) => tituloCliente(id, "Búsquedas"));
}

export default async function BusquedasPage({ params }: { params: Promise<{ id: string }> }) {
  await exigirPagina();
  const { id } = await params;
  const cliente = await obtenerCliente(id);
  if (!cliente) notFound();
  const busquedas = await listarBusquedas(id);
  return (
    <div className="contenido">
      <Subnav id={id} activo="busquedas" />
      <h1>Búsquedas de {cliente.nombre}</h1>
      <p className="lead">{cliente.que_vende} Los enlaces abren la biblioteca pública. La app no extrae anuncios.</p>
      <ArmarBusqueda clienteId={id} palabrasIniciales={cliente.palabras} />
      <div className="grid">
        {busquedas.map((b) => {
          let comunes: ReturnType<typeof enlaces> | null = null;
          const metas: { palabra: string; href: string }[] = [];
          for (const palabra of b.palabras) {
            try {
              const links = enlaces(b.pais, palabra);
              comunes = links;
              metas.push({ palabra, href: links.meta });
            } catch { /* palabra vacía */ }
          }
          return (
            <article key={b.id} className="card">
              <div className="meta"><span className="tag">{b.pais}</span><Borrar url={`/api/clientes/${id}/busquedas/${b.id}`} confirmar="¿Eliminar esta búsqueda guardada?" /></div>
              <h2>{b.nombre}</h2>
              {metas.map((m) => <p key={m.palabra}><a href={m.href} target="_blank" rel="noopener noreferrer">Meta · {m.palabra}</a></p>)}
              {comunes ? (
                <>
                  <p><a href={comunes.tiktok} target="_blank" rel="noopener noreferrer">TikTok Top Ads</a></p>
                  <p><a href={comunes.pinterest} target="_blank" rel="noopener noreferrer">Pinterest</a></p>
                  <p><a href={comunes.youtube} target="_blank" rel="noopener noreferrer">YouTube · Transparency</a></p>
                  <p><a href={comunes.youtubeMejores} target="_blank" rel="noopener noreferrer">YouTube · Best in Ads</a></p>
                </>
              ) : null}
            </article>
          );
        })}
      </div>
    </div>
  );
}
