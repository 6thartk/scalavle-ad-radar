"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { diasDesde } from "../lib/fechas.mjs";
import { AYUDA_NIVEL, NIVELES, SENALES, componerPorQue } from "../lib/referencia.mjs";
import { enviar } from "./api";

export type ReferenciaInicial = {
  id?: string;
  anunciante?: string;
  library_id?: string;
  pais?: string;
  consulta?: string;
  fecha_inicio?: string;
  fecha_revision?: string;
  formato?: string;
  versiones?: number;
  hook?: string;
  oferta?: string;
  cta?: string;
  notas?: string;
  visto?: string;
  inferido?: string;
  nivel?: string;
  ganador?: boolean;
  senales?: string[];
  por_que_texto?: string;
  tiene_captura?: boolean;
};

export function FormReferencia({
  clienteId,
  hoy,
  sugerencias,
  inicial,
}: {
  clienteId: string;
  hoy: string;
  sugerencias: string[];
  inicial?: ReferenciaInicial | null;
}) {
  const router = useRouter();
  const base = inicial || {};
  const [nivel, setNivel] = useState(base.nivel || "metadatos");
  const [fechaInicio, setFechaInicio] = useState(base.fecha_inicio || "");
  const [versiones, setVersiones] = useState(String(base.versiones || 1));
  const [texto, setTexto] = useState(base.por_que_texto || "");
  const [senales, setSenales] = useState<string[]>(base.senales || []);
  const [ganador, setGanador] = useState(base.ganador !== false);
  const [hook, setHook] = useState(base.hook || "");
  const [formato, setFormato] = useState(base.formato || "");
  const [cta, setCta] = useState(base.cta || "");
  const [libraryId, setLibraryId] = useState(base.library_id || "");
  const [error, setError] = useState("");
  const [pendiente, setPendiente] = useState(false);
  const dias = fechaInicio ? diasDesde(fechaInicio, hoy) : null;
  const porQue = useMemo(
    () => componerPorQue({ senales, texto, dias, versiones: Number(versiones) || 0 }),
    [senales, texto, dias, versiones],
  );
  const idOk = /^\d{6,32}$/.test(libraryId.trim());
  const listaId = `consultas-${inicial?.id || "nueva"}`;
  const ayuda = AYUDA_NIVEL[nivel as keyof typeof AYUDA_NIVEL] || "";

  function cambiarNivel(valor: string) {
    setNivel(valor);
    if (valor !== "video") setHook("");
    if (valor === "metadatos") {
      setFormato("");
      setCta("");
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!porQue) {
      setError("Explica por qué es ganador: elige una señal pública o escribe el motivo.");
      return;
    }
    const form = new FormData(e.currentTarget);
    form.set("nivel", nivel);
    form.set("ganador", ganador ? "true" : "false");
    form.delete("senal");
    senales.forEach((s) => form.append("senal", s));
    form.set("por_que_texto", texto);
    form.set("hook", nivel === "video" ? hook : "");
    form.set("formato", nivel === "metadatos" ? "" : formato);
    form.set("cta", nivel === "metadatos" ? "" : cta);
    form.set("fecha_inicio", fechaInicio);
    form.set("versiones", versiones);
    form.set("library_id", libraryId.trim());
    setPendiente(true);
    setError("");
    try {
      const url = inicial?.id
        ? `/api/clientes/${clienteId}/referencias/${inicial.id}`
        : `/api/clientes/${clienteId}/referencias`;
      await enviar(url, { method: inicial?.id ? "PUT" : "POST", body: form });
      router.refresh();
      if (!inicial?.id) e.currentTarget.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar.");
    } finally {
      setPendiente(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="campos">
      <label>Anunciante
        <input name="anunciante" required defaultValue={base.anunciante || ""} placeholder="Otra marca, no el cliente" />
      </label>
      <label>ID de la Biblioteca
        <input value={libraryId} onChange={(e) => setLibraryId(e.target.value)} required inputMode="numeric" />
      </label>
      {idOk ? <p className="ancho"><a href={`https://www.facebook.com/ads/library/?id=${libraryId.trim()}`} target="_blank" rel="noopener noreferrer">Abrir ficha {libraryId.trim()}</a></p> : null}
      <label>País
        <input name="pais" maxLength={2} defaultValue={base.pais || "PE"} />
      </label>
      <label>Palabra de la búsqueda
        <input name="consulta" list={listaId} defaultValue={base.consulta || ""} />
      </label>
      <datalist id={listaId}>{sugerencias.map((p) => <option key={p} value={p} />)}</datalist>
      <label>Fecha de inicio en la ficha
        <input type="date" value={fechaInicio} onChange={(e) => setFechaInicio(e.target.value)} />
      </label>
      <label>Fecha de revisión
        <input name="fecha_revision" type="date" defaultValue={base.fecha_revision || hoy} />
      </label>
      <label className="ancho">Nivel de evidencia
        <select value={nivel} onChange={(e) => cambiarNivel(e.target.value)}>
          {NIVELES.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </label>
      <p className="ayuda ancho">{ayuda}</p>
      <label>Formato
        <input value={formato} onChange={(e) => setFormato(e.target.value)} disabled={nivel === "metadatos"} />
      </label>
      <label>Versiones
        <input type="number" min={1} max={99} value={versiones} onChange={(e) => setVersiones(e.target.value)} />
      </label>
      <label className="ancho">Hook, apertura de 0 a 3 s
        <input value={hook} onChange={(e) => setHook(e.target.value)} disabled={nivel !== "video"} />
      </label>
      <label>Oferta que se lee
        <input name="oferta" defaultValue={base.oferta || ""} />
      </label>
      <label>Llamada a la acción
        <input value={cta} onChange={(e) => setCta(e.target.value)} disabled={nivel === "metadatos"} />
      </label>
      <label>Qué se vio
        <textarea name="visto" defaultValue={base.visto || ""} />
      </label>
      <label>Qué se infiere
        <textarea name="inferido" defaultValue={base.inferido || ""} />
      </label>
      <label className="ancho">Notas
        <textarea name="notas" defaultValue={base.notas || ""} />
      </label>
      <label className="check ancho">
        <input type="checkbox" checked={ganador} onChange={(e) => setGanador(e.target.checked)} />
        Marcar como anuncio ganador
      </label>
      <fieldset className="ancho">
        <legend>Por qué es ganador</legend>
        {SENALES.map(([codigo, etiqueta]) => (
          <label key={codigo} className="check">
            <input type="checkbox" checked={senales.includes(codigo)} onChange={(e) => {
              setSenales((prev) => e.target.checked ? [...prev, codigo] : prev.filter((s) => s !== codigo));
            }} />
            {etiqueta}{codigo === "dias_activo" && dias != null ? ` · ${dias} ${dias === 1 ? "día" : "días"}, calculado` : ""}
          </label>
        ))}
        <label>Texto libre
          <textarea value={texto} onChange={(e) => setTexto(e.target.value)} />
        </label>
      </fieldset>
      <div className="preview ancho">
        <b>{ganador ? "Por qué es ganador" : "Por qué se registró"}</b>
        <p>{porQue || "Elige una señal o escribe el motivo. El número de días sale de la fecha de inicio."}</p>
      </div>
      <label>Captura opcional
        <input name="captura" type="file" accept="image/jpeg,image/png,image/webp" />
      </label>
      {inicial?.tiene_captura ? (
        <label className="check">
          <input name="quitar_captura" type="checkbox" value="true" />
          Quitar la captura actual
        </label>
      ) : null}
      {error ? <p className="error ancho" role="alert">{error}</p> : null}
      <div className="ancho"><button className="primary" disabled={pendiente} type="submit">{inicial?.id ? "Guardar cambios" : "Registrar anuncio ganador"}</button></div>
    </form>
  );
}
