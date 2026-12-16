"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { enlaces } from "../lib/enlaces.mjs";
import { enviar } from "./api";

function Seguro({ href, children }: { href: string; children: string }) {
  if (!href.startsWith("https://")) return null;
  return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}

export function ArmarBusqueda({ clienteId, palabrasIniciales }: { clienteId: string; palabrasIniciales: string[] }) {
  const router = useRouter();
  const [pais, setPais] = useState("PE");
  const [texto, setTexto] = useState(palabrasIniciales.join(", "));
  const [nombre, setNombre] = useState("");
  const [error, setError] = useState("");
  const [pendiente, setPendiente] = useState(false);
  const palabras = texto.split(/[,;\n]/).map((s) => s.trim()).filter(Boolean);
  const paisOk = /^[A-Za-z]{2}$/.test(pais.trim());
  let bloques: { palabra: string; meta: string }[] = [];
  let comunes: ReturnType<typeof enlaces> | null = null;
  if (paisOk && palabras.length) {
    try {
      comunes = enlaces(pais, palabras[0]);
      bloques = palabras.map((palabra) => ({ palabra, meta: enlaces(pais, palabra).meta }));
    } catch {
      bloques = [];
    }
  }

  async function guardar(e: FormEvent) {
    e.preventDefault();
    setPendiente(true);
    setError("");
    try {
      await enviar(`/api/clientes/${clienteId}/busquedas`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ pais, palabras: texto, nombre: nombre || palabras[0] || "Búsqueda" }),
      });
      setNombre("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar.");
    } finally {
      setPendiente(false);
    }
  }

  return (
    <form onSubmit={guardar} className="panel">
      <div className="campos">
        <label>País
          <input value={pais} onChange={(e) => setPais(e.target.value.toUpperCase())} maxLength={2} aria-label="Código de país" />
        </label>
        <label>Nombre para guardarla
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={80} placeholder="Pantalones, telas…" />
        </label>
        <label className="ancho">Palabras clave
          <textarea value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Una palabra o frase por coma" />
        </label>
      </div>
      {bloques.length ? (
        <div className="grid" style={{ marginTop: 16 }}>
          {bloques.map((b) => (
            <article key={b.palabra} className="card">
              <span className="tag">Meta · {paisOk ? pais.toUpperCase() : "PE"}</span>
              <h2>{b.palabra}</h2>
              <Seguro href={b.meta}>Abrir Biblioteca de Meta</Seguro>
              <p className="ayuda">Anota el total estimado de esta palabra aparte. No lo sumes con las otras: las consultas pueden solaparse.</p>
            </article>
          ))}
          {comunes ? (
            <article className="card">
              <span className="tag">Otras bibliotecas</span>
              <h2>Aplica las palabras en el panel</h2>
              <p><Seguro href={comunes.tiktok}>TikTok Top Ads</Seguro></p>
              <p><Seguro href={comunes.pinterest}>Repositorio de Pinterest</Seguro></p>
              <p><Seguro href={comunes.youtube}>Google Ads Transparency</Seguro></p>
              <p><Seguro href={comunes.youtubeMejores}>YouTube Best in Ads</Seguro></p>
              <p className="ayuda">Estas fuentes no llevan la palabra en el enlace. Escríbela en el filtro del panel. En Pinterest, Perú puede no tener cobertura: si no aparece, anótalo como sin cobertura.</p>
            </article>
          ) : null}
        </div>
      ) : <p className="ayuda">Escribe un país de dos letras y al menos una palabra para armar los enlaces.</p>}
      {error ? <p className="error" role="alert">{error}</p> : null}
      <p><button className="primary" type="submit" disabled={pendiente || !bloques.length}>Guardar búsqueda</button></p>
    </form>
  );
}
