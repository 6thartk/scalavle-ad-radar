"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { enviar } from "./api";

type Fila = { id: string; marca: string; titulo: string; url: string };

export function FormCorte({ clienteId, serieId, plataforma, hoy }: { clienteId: string; serieId: string; plataforma: string; hoy: string }) {
  const router = useRouter();
  const [filas, setFilas] = useState<Fila[]>([{ id: "", marca: "", titulo: "", url: "" }]);
  const [error, setError] = useState("");
  const [pendiente, setPendiente] = useState(false);

  function poner(i: number, campo: keyof Fila, valor: string) {
    setFilas((prev) => prev.map((f, n) => n === i ? { ...f, [campo]: valor } : f));
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setPendiente(true);
    setError("");
    try {
      await enviar(`/api/clientes/${clienteId}/series/${serieId}/cortes`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          fecha: form.get("fecha"),
          total_estimado: form.get("total"),
          coverage: form.get("coverage"),
          nota: form.get("nota"),
          anuncios: filas,
        }),
      });
      setFilas([{ id: "", marca: "", titulo: "", url: "" }]);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar.");
    } finally {
      setPendiente(false);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <p className="aviso">Anota otra vez las fichas que sigues viendo. Si el corte queda consultado y vacío, las anteriores figuran como que no reaparecieron. Un corte pendiente no cuenta como ausencia.</p>
      <div className="campos">
        <label>Fecha del corte
          <input name="fecha" type="date" required defaultValue={hoy} />
        </label>
        <label>Total estimado
          <input name="total" type="number" min={0} placeholder="El número que muestra la biblioteca" />
        </label>
        <label>Cobertura
          <select name="coverage" defaultValue="consultado">
            <option value="consultado">Consultado</option>
            <option value="pendiente">Pendiente</option>
            <option value="sin cobertura">Sin cobertura</option>
          </select>
        </label>
        <label>Nota
          <input name="nota" placeholder="Qué pasó al abrir la biblioteca" />
        </label>
      </div>
      <h3>Fichas activas anotadas</h3>
      {filas.map((fila, i) => (
        <div className="campos" key={i}>
          <label>ID
            <input value={fila.id} onChange={(e) => poner(i, "id", e.target.value)} />
          </label>
          <label>Anunciante
            <input value={fila.marca} onChange={(e) => poner(i, "marca", e.target.value)} />
          </label>
          <label>Título u oferta
            <input value={fila.titulo} onChange={(e) => poner(i, "titulo", e.target.value)} />
          </label>
          {plataforma !== "Meta" ? (
            <label>Enlace oficial
              <input value={fila.url} onChange={(e) => poner(i, "url", e.target.value)} placeholder="https://" />
            </label>
          ) : null}
        </div>
      ))}
      <p className="acciones">
        <button type="button" onClick={() => setFilas((prev) => prev.length >= 25 ? prev : [...prev, { id: "", marca: "", titulo: "", url: "" }])}>Añadir ficha</button>
        {filas.length > 1 ? <button type="button" className="quiet" onClick={() => setFilas((prev) => prev.slice(0, -1))}>Quitar última</button> : null}
      </p>
      <p className="ayuda">Hasta 25 fichas, el límite de seguimiento del kit. En Meta el enlace se arma con el ID.</p>
      {error ? <p className="error" role="alert">{error}</p> : null}
      <button className="primary" disabled={pendiente}>Guardar corte</button>
    </form>
  );
}
