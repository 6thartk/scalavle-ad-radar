import { randomUUID } from "node:crypto";
import { NOMBRE_TOKEN_BOT, basePublica, webhookAnalisis } from "./config.mjs";
import { crearReferencia, obtenerCliente } from "./datos";
import { sql } from "./db";
import { ErrorDatos, traducirError } from "./errores";
import { cargaWebhook } from "./bot.mjs";
import { validarReferencia } from "./referencia.mjs";
import { entregarAnalisis } from "./webhook.mjs";

export type Trabajo = {
  id: string;
  cliente_id: string;
  enlace_marca: string;
  pais: string;
  notas: string;
  estado: string;
  error: string;
  resumen: string;
  palabras: string[];
  conteos: Record<string, number>;
  patrones: { titulo: string; detalle: string }[];
  pruebas: { control: string; variante: string; indicador: string }[];
  creado: string;
  actualizado: string;
};

function ahora() {
  return new Date().toISOString();
}

function comoLista(v: unknown): string[] {
  const dato = typeof v === "string" ? JSON.parse(v) : v;
  return Array.isArray(dato) ? dato.map(String) : [];
}

function comoObjeto(v: unknown): Record<string, number> {
  const dato = typeof v === "string" ? JSON.parse(v) : v;
  if (!dato || typeof dato !== "object" || Array.isArray(dato)) return {};
  return Object.fromEntries(Object.entries(dato).map(([k, n]) => [k, Number(n)]));
}

function comoBloques<T>(v: unknown): T[] {
  const dato = typeof v === "string" ? JSON.parse(v) : v;
  return Array.isArray(dato) ? (dato as T[]) : [];
}

function fila(f: Record<string, unknown>): Trabajo {
  return {
    id: String(f.id),
    cliente_id: String(f.cliente_id),
    enlace_marca: String(f.enlace_marca),
    pais: String(f.pais),
    notas: String(f.notas || ""),
    estado: String(f.estado),
    error: String(f.error || ""),
    resumen: String(f.resumen || ""),
    palabras: comoLista(f.palabras),
    conteos: comoObjeto(f.conteos),
    patrones: comoBloques(f.patrones),
    pruebas: comoBloques(f.pruebas),
    creado: String(f.creado),
    actualizado: String(f.actualizado),
  };
}

const CAMPOS = `id, cliente_id, enlace_marca, pais, notas, estado, error, resumen, palabras, conteos, patrones, pruebas, creado, actualizado`;

export async function listarTrabajos(clienteId: string) {
  const filas = await sql<Record<string, unknown>>(
    `select ${CAMPOS} from analisis where cliente_id=$1 order by creado desc`,
    [clienteId],
  );
  return filas.map(fila);
}

export async function obtenerTrabajo(id: string) {
  const filas = await sql<Record<string, unknown>>(`select ${CAMPOS} from analisis where id=$1`, [id]);
  return filas[0] ? fila(filas[0]) : null;
}

async function despachar(trabajo: Trabajo, nombre: string) {
  const secreto = (process.env[NOMBRE_TOKEN_BOT] ?? "").trim();
  const url = webhookAnalisis();
  const base = basePublica();
  if (!secreto) throw new ErrorDatos("Falta RADAR_BOT_TOKEN en el servidor. El encargo no se envió.");
  if (!url || !base) throw new ErrorDatos("Faltan RADAR_WEBHOOK_URL o RADAR_PUBLIC_BASE_URL. El encargo no se envió.");
  await entregarAnalisis(cargaWebhook(trabajo, nombre, base), { secreto, url });
}

export async function crearTrabajo(clienteId: string, valor: { enlace: string; pais: string; notas: string }) {
  const cliente = await obtenerCliente(clienteId);
  if (!cliente) throw new ErrorDatos("No encuentro ese cliente.");
  const id = randomUUID();
  const marca = ahora();
  await sql(
    `insert into analisis (id, cliente_id, enlace_marca, pais, notas, estado, error, creado, actualizado)
     values ($1,$2,$3,$4,$5,'pendiente','',$6,$6)`,
    [id, clienteId, valor.enlace, valor.pais, valor.notas, marca],
  );
  const trabajo = await obtenerTrabajo(id);
  if (!trabajo) throw new ErrorDatos("No pude crear el análisis.");
  try {
    await despachar(trabajo, cliente.nombre);
  } catch (error) {
    const mensaje = error instanceof Error ? error.message : "No se pudo avisar al bot.";
    await sql(`update analisis set estado='fallido', error=$2, actualizado=$3 where id=$1`, [id, mensaje.slice(0, 500), ahora()]);
  }
  return obtenerTrabajo(id);
}

export async function reintentarTrabajo(clienteId: string, id: string) {
  const cliente = await obtenerCliente(clienteId);
  if (!cliente) throw new ErrorDatos("No encuentro ese cliente.");
  const filas = await sql<Record<string, unknown>>(
    `update analisis set estado='pendiente', error='', actualizado=$3 where id=$1 and cliente_id=$2 and estado='fallido' returning ${CAMPOS}`,
    [id, clienteId, ahora()],
  );
  if (!filas[0]) throw new ErrorDatos("Solo se reintenta un análisis fallido.");
  const trabajo = fila(filas[0]);
  try {
    await despachar(trabajo, cliente.nombre);
  } catch (error) {
    const mensaje = error instanceof Error ? error.message : "No se pudo avisar al bot.";
    await sql(`update analisis set estado='fallido', error=$2, actualizado=$3 where id=$1`, [id, mensaje.slice(0, 500), ahora()]);
  }
  return obtenerTrabajo(id);
}

function exigirAbierto(trabajo: Trabajo) {
  if (trabajo.estado === "listo" || trabajo.estado === "fallido") {
    throw new ErrorDatos("Ese análisis ya está cerrado.");
  }
}

export async function marcarEnProceso(id: string) {
  const trabajo = await obtenerTrabajo(id);
  if (!trabajo) throw new ErrorDatos("No encuentro ese análisis.");
  exigirAbierto(trabajo);
  await sql(`update analisis set estado='en_proceso', error='', actualizado=$2 where id=$1`, [id, ahora()]);
  return obtenerTrabajo(id);
}

export async function guardarResumen(id: string, valor: { resumen: string; palabras: string[]; conteos: Record<string, number> }) {
  const trabajo = await obtenerTrabajo(id);
  if (!trabajo) throw new ErrorDatos("No encuentro ese análisis.");
  exigirAbierto(trabajo);
  await sql(
    `update analisis set estado='en_proceso', resumen=$2, palabras=$3::jsonb, conteos=$4::jsonb, actualizado=$5 where id=$1`,
    [id, valor.resumen, JSON.stringify(valor.palabras), JSON.stringify(valor.conteos), ahora()],
  );
  return obtenerTrabajo(id);
}

export async function guardarHallazgos(
  id: string,
  valor: { patrones: { titulo: string; detalle: string }[]; pruebas: { control: string; variante: string; indicador: string }[] },
) {
  const trabajo = await obtenerTrabajo(id);
  if (!trabajo) throw new ErrorDatos("No encuentro ese análisis.");
  exigirAbierto(trabajo);
  await sql(
    `update analisis set estado='en_proceso', patrones=$2::jsonb, pruebas=$3::jsonb, actualizado=$4 where id=$1`,
    [id, JSON.stringify(valor.patrones), JSON.stringify(valor.pruebas), ahora()],
  );
  return obtenerTrabajo(id);
}

export async function cerrarTrabajo(id: string, valor: { estado: string; error: string }) {
  const trabajo = await obtenerTrabajo(id);
  if (!trabajo) throw new ErrorDatos("No encuentro ese análisis.");
  exigirAbierto(trabajo);
  await sql(`update analisis set estado=$2, error=$3, actualizado=$4 where id=$1`, [id, valor.estado, valor.error, ahora()]);
  return obtenerTrabajo(id);
}

export async function guardarReferenciasBot(id: string, anuncios: Record<string, unknown>[]) {
  const trabajo = await obtenerTrabajo(id);
  if (!trabajo) throw new ErrorDatos("No encuentro ese análisis.");
  exigirAbierto(trabajo);
  if (!Array.isArray(anuncios) || anuncios.length === 0) throw new ErrorDatos("Incluye al menos un anuncio.");
  if (anuncios.length > 25) throw new ErrorDatos("Envía hasta 25 anuncios por llamada.");
  const guardadas: string[] = [];
  const errores: { indice: number; error: string }[] = [];
  for (let i = 0; i < anuncios.length; i += 1) {
    const validado = validarReferencia({ ...anuncios[i], pais: anuncios[i]?.pais || trabajo.pais });
    if (!validado.ok) {
      errores.push({ indice: i, error: validado.error });
      continue;
    }
    try {
      const refId = await crearReferencia(trabajo.cliente_id, validado.valor, null, "bot");
      guardadas.push(refId);
    } catch (error) {
      const traducido = traducirError(error);
      errores.push({
        indice: i,
        error: traducido || (error instanceof ErrorDatos ? error.message : "No se pudo guardar la ficha."),
      });
    }
  }
  if (guardadas.length) {
    await sql(`update analisis set estado='en_proceso', actualizado=$2 where id=$1`, [id, ahora()]);
  }
  return { guardadas, errores };
}
