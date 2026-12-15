"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { enviar } from "./api";

export function FormCliente({
  cliente,
}: {
  cliente?: { id: string; nombre: string; instagram: string; facebook: string; que_vende: string; palabras: string[] } | null;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pendiente, setPendiente] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setPendiente(true);
    setError("");
    try {
      const data = await enviar(cliente ? `/api/clientes/${cliente.id}` : "/api/clientes", {
        method: cliente ? "PUT" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          nombre: form.get("nombre"),
          instagram: form.get("instagram"),
          facebook: form.get("facebook"),
          que_vende: form.get("que_vende"),
          palabras: form.get("palabras"),
        }),
      });
      if (!cliente && data.id) router.push(`/clientes/${data.id}`);
      router.refresh();
      if (!cliente) e.currentTarget.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar.");
    } finally {
      setPendiente(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="campos">
      <label>Nombre
        <input name="nombre" required maxLength={120} defaultValue={cliente?.nombre || ""} />
      </label>
      <label>Qué vende
        <input name="que_vende" maxLength={500} defaultValue={cliente?.que_vende || ""} placeholder="Pantalones, telas por kilo…" />
      </label>
      <label>Instagram
        <input name="instagram" maxLength={200} defaultValue={cliente?.instagram || ""} placeholder="@marca" />
      </label>
      <label>Facebook
        <input name="facebook" maxLength={200} defaultValue={cliente?.facebook || ""} placeholder="Página o @usuario" />
      </label>
      <label className="ancho">Palabras clave
        <input name="palabras" defaultValue={cliente?.palabras.join(", ") || ""} placeholder="Separadas por coma" />
      </label>
      {error ? <p className="error ancho" role="alert">{error}</p> : null}
      <div className="ancho"><button className="primary" disabled={pendiente} type="submit">{cliente ? "Guardar ficha" : "Crear cliente"}</button></div>
    </form>
  );
}
