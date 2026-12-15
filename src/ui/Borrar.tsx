"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { enviar } from "./api";

export function Borrar({ url, confirmar, etiqueta = "Eliminar", alInicio = false }: { url: string; confirmar: string; etiqueta?: string; alInicio?: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  return (
    <>
      <button type="button" className="quiet" onClick={async () => {
        if (!window.confirm(confirmar)) return;
        try {
          await enviar(url, { method: "DELETE" });
          if (alInicio) window.location.href = "/";
          else router.refresh();
        } catch (e) {
          setError(e instanceof Error ? e.message : "No se pudo eliminar.");
        }
      }}>{etiqueta}</button>
      {error ? <span className="error">{error}</span> : null}
    </>
  );
}
