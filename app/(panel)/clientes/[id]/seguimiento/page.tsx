import Link from "next/link";
import { notFound } from "next/navigation";
import { analizarSerie } from "@/src/lib/analisis.mjs";
import { listarCortes, listarSeries, obtenerCliente } from "@/src/lib/datos";
import { tituloCliente } from "@/src/lib/titulo";
import { enlaces } from "@/src/lib/enlaces.mjs";
import { hoyLima } from "@/src/lib/fechas.mjs";
import { exigirPagina } from "@/src/lib/sesion";
import { Analisis } from "@/src/ui/Analisis";
import { Borrar } from "@/src/ui/Borrar";
import { FormCorte } from "@/src/ui/FormCorte";
import { FormMinDias } from "@/src/ui/FormMinDias";
import { FormSerie } from "@/src/ui/FormSerie";
import { Subnav } from "@/src/ui/Subnav";

export function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return params.then(({ id }) => tituloCliente(id, "Seguimiento"));
}

export default async function SeguimientoPage({ params }: { params: Promise<{ id: string }> }) {
  await exigirPagina();
  const { id } = await params;
  const cliente = await obtenerCliente(id);
  if (!cliente) notFound();
  const series = await listarSeries(id);
  const hoy = hoyLima();
  return (
    <div className="contenido">
      <Subnav id={id} activo="seguimiento" />
      <h1>Seguimiento semanal de {cliente.nombre}</h1>
      <p className="lead">Cada serie es una búsqueda fija. El equipo anota la fecha, el total estimado y las fichas activas que vio. La comparación usa la misma lógica que <code>scout.py seguimiento</code> y <code>comparar</code>, con frecuencia semanal y el mínimo de días de la serie.</p>
      {series.length === 0 ? <p className="vacio">Todavía no hay series. La primera documenta la base.</p> : null}
      {await Promise.all(series.map(async (serie) => {
        const cortes = await listarCortes(serie.id);
        const resultado = analizarSerie(serie, cortes);
        let meta = "";
        try { meta = enlaces(serie.pais, serie.consulta).meta; } catch { meta = ""; }
        return (
          <article key={serie.id} className="panel">
            <div className="meta">
              <span className="tag">{serie.plataforma} · {serie.pais}</span>
              {serie.origen === "ejemplo" ? <span className="tag">Ejemplo</span> : null}
              <Borrar url={`/api/clientes/${id}/series/${serie.id}`} confirmar="¿Eliminar esta serie y sus cortes?" />
            </div>
            <h2>{serie.nombre}</h2>
            <p>{serie.consulta} · {serie.filters} · mínimo {serie.min_dias} días</p>
            {serie.origen === "ejemplo" ? <p className="aviso">Serie de ejemplo. Las fichas salen de la muestra pública del repositorio y las fechas sirven para ver el cambio entre cortes. No es una consulta nueva a la biblioteca.</p> : null}
            {meta ? <p><a href={meta} target="_blank" rel="noopener noreferrer">Abrir esta búsqueda en Meta</a></p> : null}
            <FormMinDias clienteId={id} serieId={serie.id} minDias={serie.min_dias} />
            {cortes.length ? <Analisis plataforma={serie.plataforma} minDias={serie.min_dias} cortes={cortes} resultado={resultado} /> : <p className="vacio">Sin cortes. El primero documenta la base y no declara novedades.</p>}
            <ul className="lista-simple">
              {cortes.map((c) => (
                <li key={c.id}>
                  <Link href={`/api/clientes/${id}/series/${serie.id}/cortes/${c.id}`}>{c.fecha}.json</Link>
                  {" "}
                  <Borrar url={`/api/clientes/${id}/series/${serie.id}/cortes/${c.id}`} confirmar={`¿Eliminar el corte del ${c.fecha}?`} etiqueta="Quitar" />
                </li>
              ))}
            </ul>
            <details>
              <summary>Añadir corte semanal</summary>
              <FormCorte clienteId={id} serieId={serie.id} plataforma={serie.plataforma} hoy={hoy} />
            </details>
          </article>
        );
      }))}
      <details className="panel" open={series.length === 0}>
        <summary>Nueva serie</summary>
        <FormSerie clienteId={id} />
      </details>
    </div>
  );
}
