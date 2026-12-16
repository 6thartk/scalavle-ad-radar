import Link from "next/link";
import { listarClientes } from "@/src/lib/datos";
import { exigirPagina } from "@/src/lib/sesion";
import { FormCliente } from "@/src/ui/FormCliente";

export default async function Inicio() {
  await exigirPagina();
  const clientes = await listarClientes();
  return (
    <>
      <section className="hero">
        <div className="contenido">
          <p className="marca">Equipo de medios pagos · Lima</p>
          <h1>Radar de anuncios</h1>
          <p>Arma enlaces a las bibliotecas públicas, registra anuncios ganadores de otras marcas y guarda el seguimiento semanal. La Biblioteca de Meta no tiene API abierta para anuncios comerciales en Perú: esta herramienta no la consulta ni descarga videos. El equipo abre el enlace y anota lo que ve.</p>
        </div>
      </section>
      <div className="contenido">
        <div className="grid">
          {clientes.map((c) => (
            <article key={c.id} className="card">
              <h2><Link href={`/clientes/${c.id}`}>{c.nombre}</Link></h2>
              <p>{c.que_vende || "Sin descripción todavía."}</p>
              <p className="ayuda">{c.palabras.length ? c.palabras.join(" · ") : "Sin palabras clave."}</p>
              <p className="meta">
                <span className="tag">{c.ganadores || 0} ganadores</span>
                <span className="tag">{c.busquedas || 0} búsquedas</span>
                <span className="tag">{c.series || 0} series</span>
              </p>
            </article>
          ))}
        </div>
        <details className="panel" id="nuevo" open={clientes.length === 0}>
          <summary>Nuevo cliente</summary>
          <FormCliente />
        </details>
      </div>
    </>
  );
}
