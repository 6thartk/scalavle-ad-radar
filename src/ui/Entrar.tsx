"use client";

import { FormEvent, useState } from "react";

export function EntrarForm({ listo }: { listo: boolean }) {
  const [codigo, setCodigo] = useState("");
  const [error, setError] = useState("");
  const [pendiente, setPendiente] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setPendiente(true);
    setError("");
    const res = await fetch("/api/entrar", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ codigo }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setError(data.error || "No pude entrar.");
      setPendiente(false);
      return;
    }
    window.location.href = "/";
  }

  return (
    <div className="puerta">
      <div className="marca"><strong><i />SCALAVLE</strong><span>Radar de anuncios</span></div>
      <h1>Código del equipo</h1>
      <p className="lead">Herramienta de medios pagos en Lima. El mismo código abre las búsquedas, los anuncios ganadores y el seguimiento de todo el equipo.</p>
      {listo ? (
        <form onSubmit={onSubmit}>
          <label>Código de acceso
            <input type="password" name="codigo" autoComplete="current-password" autoFocus value={codigo} onChange={(e) => setCodigo(e.target.value)} required />
          </label>
          {error ? <p className="error" role="alert">{error}</p> : null}
          <button className="primary" type="submit" disabled={pendiente}>{pendiente ? "Entrando…" : "Entrar"}</button>
        </form>
      ) : (
        <p className="aviso" role="status">El código de acceso todavía no está configurado en el servidor. La herramienta permanece cerrada.</p>
      )}
    </div>
  );
}
