export class ErrorDatos extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ErrorDatos";
  }
}

export function traducirError(e: unknown): string | null {
  if (!e || typeof e !== "object") return null;
  const err = e as { code?: string; constraint?: string; message?: string };
  const constraint = err.constraint || "";
  const message = err.message || "";
  if (err.code === "23503") return "No encuentro ese registro.";
  if (err.code === "23505" || /duplicate key|unique constraint/i.test(message)) {
    if (constraint.includes("library") || /referencias_library/i.test(message)) {
      return "Esa ficha ya está registrada en este cliente.";
    }
    if (constraint.includes("fecha") || /cortes_fecha/i.test(message)) return "Ya hay un corte en esa fecha.";
    if (constraint.includes("busqueda") || /series_busqueda/i.test(message)) {
      return "Ya existe una serie con la misma búsqueda y los mismos filtros.";
    }
    return "Ese registro ya existe.";
  }
  return null;
}

export function logSafe(e: unknown) {
  const msg = e instanceof Error ? e.message : String(e);
  if (/postgres:\/\/|DATABASE_URL|SCALAVLE_RADAR_GATE|RADAR_BOT_TOKEN/i.test(msg)) {
    console.error("Error interno. El detalle se omitió.");
    return;
  }
  console.error(msg);
}
