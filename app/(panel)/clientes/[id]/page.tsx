import Link from "next/link";
import { notFound } from "next/navigation";
import { obtenerCliente } from "@/src/lib/datos";
import { tituloCliente } from "@/src/lib/titulo";
import { enlaceRed } from "@/src/lib/enlaces.mjs";
import { exigirPagina } from "@/src/lib/sesion";
import { Borrar } from "@/src/ui/Borrar";
import { FormCliente } from "@/src/ui/FormCliente";
import { Subnav } from "@/src/ui/Subnav";

function Red({ valor, red, etiqueta }: { valor: string; red: "instagram" | "facebook"; etiqueta: string }) {
  const href = enlaceRed(valor, red);
  if (!valor) return null;
  return <p>{etiqueta}: {href ? <a href={href} target="_blank" rel="noopener noreferrer">{valor}</a> : valor}</p>;
}

export function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return params.then(({ id }) => tituloCliente(id, "Ficha"));
}

export default async function ClientePage({ params }: { params: Promise<{ id: string }> }) {
  await exigirPagina();
  const { id } = await params;
  const cliente = await obtenerCliente(id);
  if (!cliente) notFound();
  return (
    <div className="contenido">
      <Subnav id={id} activo="ficha" />
      <h1>{cliente.nombre}</h1>
      <p>{cliente.que_vende || "Todavía no hay descripción de lo que vende."}</p>
      <Red valor={cliente.instagram} red="instagram" etiqueta="Instagram" />
      <Red valor={cliente.facebook} red="facebook" etiqueta="Facebook" />
      <p className="ayuda">{cliente.palabras.length ? cliente.palabras.join(" · ") : "Sin palabras clave."}</p>
      <div className="grid">
        <Link className="card" href={`/clientes/${id}/busquedas`}><h2>Búsquedas</h2><p>{cliente.busquedas} guardadas. Enlaces listos para Meta, TikTok, Pinterest y YouTube.</p></Link>
        <Link className="card" href={`/clientes/${id}/referencias`}><h2>Anuncios ganadores</h2><p>{cliente.ganadores} con marca de ganador, de {cliente.referencias} fichas.</p></Link>
        <Link className="card" href={`/clientes/${id}/seguimiento`}><h2>Seguimiento semanal</h2><p>{cliente.series} series con cortes y comparación.</p></Link>
        <Link className="card" href={`/clientes/${id}/analizar`}><h2>Analizar marca</h2><p>Un enlace de Instagram o Facebook, y el bot devuelve la investigación.</p></Link>
      </div>
      <details className="panel">
        <summary>Editar ficha</summary>
        <FormCliente cliente={cliente} />
      </details>
      <p><Borrar url={`/api/clientes/${id}`} alInicio confirmar={`Se borra ${cliente.nombre} con sus búsquedas, fichas y series.`} etiqueta="Eliminar cliente" /></p>
    </div>
  );
}
