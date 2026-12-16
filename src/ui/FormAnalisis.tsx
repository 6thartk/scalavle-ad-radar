"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { enviar } from "./api";

export function FormAnalisis({ clienteId, enlaceInicial, configurado }: { clienteId: string; enlaceInicial: string; configurado: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pendiente, setPendiente] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setPendiente(true);
    setError("");
    try {
      const data = await enviar(`/api/clientes/${clienteId}/analisis`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          enlace: form.get("enlace"),
          pais: form.get("pais"),
          notas: form.get("notas"),
        }),
      });
      if (data && (data as { estado?: string }).estado === "fallido") {
        setError(String((data as { error?: string }).error || "El bot no recibió el encargo."));
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo enviar.");
    } finally {
      setPendiente(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="campos">
      {!configurado ? <p className="aviso ancho">El análisis automático no está configurado</p> : null}
      <label className="ancho">Enlace de la marca
        <input name="enlace" type="url" required disabled={!configurado} defaultValue={enlaceInicial} placeholder="https://instagram.com/marca o https://facebook.com/marca" />
      </label>
      <label>País
        <input name="pais" maxLength={2} defaultValue="PE" disabled={!configurado} />
      </label>
      <label>Notas para el bot
        <input name="notas" placeholder="Qué vende, qué quieres mirar" disabled={!configurado} />
      </label>
      <p className="ayuda ancho">Analizar entrega el enlace a un bot que abre la marca en su navegador y escribe aquí el resumen, las búsquedas y los anuncios ganadores. Esta app no abre la biblioteca por su cuenta.</p>
      {error ? <p className="error ancho" role="alert">{error}</p> : null}
      <div className="ancho"><button className="primary" disabled={!configurado || pendiente}>{pendiente ? "Enviando…" : "Analizar"}</button></div>
    </form>
  );
}

export function Reintentar({ clienteId, jobId }: { clienteId: string; jobId: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  return (
    <>
      <button type="button" onClick={async () => {
        setError("");
        try {
          await enviar(`/api/clientes/${clienteId}/analisis/${jobId}/reintentar`, { method: "POST" });
          router.refresh();
        } catch (err) {
          setError(err instanceof Error ? err.message : "No se pudo reintentar.");
        }
      }}>Reintentar</button>
      {error ? <span className="error">{error}</span> : null}
    </>
  );
}
