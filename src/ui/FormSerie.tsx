"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { enviar } from "./api";

export function FormSerie({ clienteId }: { clienteId: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pendiente, setPendiente] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setPendiente(true);
    setError("");
    try {
      await enviar(`/api/clientes/${clienteId}/series`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          nombre: form.get("nombre"),
          consulta: form.get("consulta"),
          pais: form.get("pais"),
          plataforma: form.get("plataforma"),
          min_dias: Number(form.get("min_dias")),
          filters: form.get("filters"),
        }),
      });
      e.currentTarget.reset();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar.");
    } finally {
      setPendiente(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="campos">
      <label>Nombre de la serie
        <input name="nombre" required placeholder="Pantalón baggy · Meta" />
      </label>
      <label>Competidor o palabra
        <input name="consulta" required placeholder="pantalón baggy" />
      </label>
      <label>País
        <input name="pais" defaultValue="PE" maxLength={2} />
      </label>
      <label>Plataforma
        <select name="plataforma" defaultValue="Meta">
          <option>Meta</option><option>TikTok</option><option>Pinterest</option><option>YouTube</option>
        </select>
      </label>
      <label>Mínimo de días
        <input name="min_dias" type="number" min={1} max={3650} defaultValue={14} />
      </label>
      <label>Filtros fijos
        <input name="filters" defaultValue="límite 25 · activos · orden de la biblioteca" />
      </label>
      <p className="ayuda ancho">La serie repite la misma búsqueda. Si cambias la palabra, el país, la plataforma o los filtros, abre otra serie. El mínimo de días solo cambia la lectura, no la búsqueda.</p>
      {error ? <p className="error ancho" role="alert">{error}</p> : null}
      <div className="ancho"><button className="primary" disabled={pendiente}>Crear serie semanal</button></div>
    </form>
  );
}
