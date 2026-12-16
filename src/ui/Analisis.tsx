import { mostrarFecha } from "../lib/fechas.mjs";
import { hrefPublico } from "../lib/scout.mjs";

type CorteVista = { fecha: string; total_estimado: number | null; coverage: string; anuncios: { ad_id: string }[] };
type Anuncio = { id: string; marca: string; titulo: string; primera_observacion: string; ultima_observacion: string; dias_entre_observaciones: number; en_ultimo_corte: boolean; url: string };
type Resultado = {
  error: string;
  historial: null | {
    cortes: string[];
    cortes_sin_datos: string[];
    sostenidos: string[];
    nuevos_en_ultimo_corte: string[];
    no_reaparecio: string[];
    saltos?: string[][];
    proximo_corte?: string;
    anuncios: Anuncio[];
  };
  comparar: null | { error?: string; primera_observacion?: string[]; ambos_cortes?: string[]; no_reaparecio?: string[] };
};

function Lista({ urls, plataforma, vacio }: { urls: string[]; plataforma: string; vacio: string }) {
  if (!urls.length) return <p className="vacio">{vacio}</p>;
  return (
    <ul className="lista-simple">
      {urls.map((u) => {
        const href = hrefPublico(u, plataforma);
        let etiqueta = u;
        try { etiqueta = new URL(u).searchParams.get("id") || u; } catch { /* texto plano */ }
        return <li key={u}>{href ? <a href={href} target="_blank" rel="noopener noreferrer">{etiqueta}</a> : etiqueta}</li>;
      })}
    </ul>
  );
}

export function Analisis({ plataforma, minDias, cortes, resultado }: { plataforma: string; minDias: number; cortes: CorteVista[]; resultado: Resultado }) {
  const h = resultado.historial;
  return (
    <div>
      <table>
        <caption className="ayuda">Totales estimados anotados para esta misma búsqueda. No se suman con otras consultas y no miden gasto.</caption>
        <thead><tr><th>Fecha</th><th>Total estimado</th><th>Fichas anotadas</th><th>Cambio del total</th></tr></thead>
        <tbody>
          {cortes.map((c, i) => {
            const prev = cortes[i - 1]?.total_estimado;
            const delta = prev != null && c.total_estimado != null ? c.total_estimado - prev : null;
            return (
              <tr key={c.fecha}>
                <td>{mostrarFecha(c.fecha)}</td>
                <td>{c.coverage === "consultado" ? (c.total_estimado ?? "—") : c.coverage}</td>
                <td>{c.anuncios.length}</td>
                <td>{delta == null ? "—" : delta > 0 ? `+${delta}` : String(delta)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {resultado.error ? <p className="aviso">{resultado.error}</p> : null}
      {h && h.cortes.length === 1 ? <p className="aviso">Primer corte: esta es la base. No hay novedades que declarar.</p> : null}
      {h ? (
        <div className="grid">
          <section className="card">
            <h3>Sostenidos</h3>
            <p className="ayuda">Siguen en el último corte y la primera observación fue hace al menos {minDias} días. Esos días miden el intervalo entre observaciones, no los días de pauta.</p>
            <Lista urls={h.sostenidos} plataforma={plataforma} vacio="Ninguno con ese mínimo." />
          </section>
          <section className="card">
            <h3>Nuevos en el último corte</h3>
            <p className="ayuda">Primera vez en la muestra. No equivale a un anuncio recién lanzado: mira la fecha de inicio.</p>
            <Lista urls={h.nuevos_en_ultimo_corte} plataforma={plataforma} vacio="Ninguno." />
          </section>
          <section className="card">
            <h3>No reapareció</h3>
            <p className="ayuda">No está en el último corte consultado. Pudo salir de la muestra por el orden o el límite. No significa que se haya dado de baja.</p>
            <Lista urls={h.no_reaparecio} plataforma={plataforma} vacio="Ninguno." />
          </section>
        </div>
      ) : null}
      {h?.saltos?.length ? <p className="aviso">Hay saltos mayores que una semana: {h.saltos.map(([a, b]) => `${mostrarFecha(a)} → ${mostrarFecha(b)}`).join(", ")}. Un salto debilita la lectura de continuidad.</p> : null}
      {h?.proximo_corte ? <p>Próximo corte de recordatorio: <strong>{mostrarFecha(h.proximo_corte)}</strong>. La app no abre la biblioteca sola.</p> : null}
      {h?.cortes_sin_datos?.length ? <p className="ayuda">Cortes sin datos, que no cuentan como ausencia: {h.cortes_sin_datos.map(mostrarFecha).join(", ")}.</p> : null}
      {resultado.comparar && !resultado.comparar.error && h && h.cortes.length > 1 ? (
        <section>
          <h3>Contraste de los dos últimos cortes consultados</h3>
          <div className="grid">
            <article className="card"><h3>En ambos</h3><Lista urls={resultado.comparar.ambos_cortes || []} plataforma={plataforma} vacio="Ninguno." /></article>
            <article className="card"><h3>Solo en el último</h3><Lista urls={resultado.comparar.primera_observacion || []} plataforma={plataforma} vacio="Ninguno." /></article>
            <article className="card"><h3>Solo en el anterior</h3><Lista urls={resultado.comparar.no_reaparecio || []} plataforma={plataforma} vacio="Ninguno." /></article>
          </div>
        </section>
      ) : null}
      {h?.anuncios?.length ? (
        <table>
          <thead><tr><th>Anunciante</th><th>Primera</th><th>Última</th><th>Días entre observaciones</th><th>En el último corte</th></tr></thead>
          <tbody>
            {h.anuncios.map((a) => (
              <tr key={a.id}>
                <td>{a.marca}{a.titulo ? ` · ${a.titulo}` : ""}</td>
                <td>{mostrarFecha(a.primera_observacion)}</td>
                <td>{mostrarFecha(a.ultima_observacion)}</td>
                <td>{a.dias_entre_observaciones}</td>
                <td>{a.en_ultimo_corte ? "Sí" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </div>
  );
}
