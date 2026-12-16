"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { enviar } from "./api";

export function FormMinDias({ clienteId, serieId, minDias }: { clienteId: string; serieId: string; minDias: number }) {
  const router = useRouter();
  const [error, setError] = useState("");
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const valor = Number(new FormData(e.currentTarget).get("min_dias"));
    setError("");
    try {
      await enviar(`/api/clientes/${clienteId}/series/${serieId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ min_dias: valor }),
      });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar.");
    }
  }
  return (
    <form onSubmit={onSubmit} className="fila">
      <label>Mínimo de días para sostenidos
        <input name="min_dias" type="number" min={1} max={3650} defaultValue={minDias} />
      </label>
      <button type="submit">Actualizar lectura</button>
      {error ? <span className="error">{error}</span> : null}
    </form>
  );
}
