import { randomUUID } from "node:crypto";
import { sql } from "./db";
import { ErrorDatos } from "./errores";
import { hoyLima } from "./fechas.mjs";

export type Cliente = {
  id: string;
  nombre: string;
  instagram: string;
  facebook: string;
  que_vende: string;
  palabras: string[];
  creado: string;
  busquedas?: number;
  referencias?: number;
  ganadores?: number;
  series?: number;
};

export type Busqueda = { id: string; nombre: string; pais: string; palabras: string[]; creado: string };
export type Referencia = {
  id: string;
  anunciante: string;
  library_id: string;
  pais: string;
  consulta: string;
  fecha_inicio: string;
  fecha_revision: string;
  formato: string;
  versiones: number;
  hook: string;
  oferta: string;
  cta: string;
  notas: string;
  visto: string;
  inferido: string;
  nivel: string;
  ganador: boolean;
  por_que: string;
  por_que_texto: string;
  senales: string[];
  url: string;
  origen: string;
  creado: string;
  tiene_captura: boolean;
};
export type Serie = {
  id: string;
  nombre: string;
  plataforma: string;
  pais: string;
  consulta: string;
  status: string;
  filters: string;
  frecuencia: string;
  min_dias: number;
  origen: string;
  creado: string;
};
export type AnuncioCorte = { ad_id: string; marca: string; titulo: string; inicio: string; url: string };
export type Corte = {
  id: string;
  fecha: string;
  total_estimado: number | null;
  coverage: string;
  coverage_note: string;
  anuncios: AnuncioCorte[];
};

function comoLista(v: unknown): string[] {
  const dato = typeof v === "string" ? JSON.parse(v) : v;
  return Array.isArray(dato) ? dato.map(String) : [];
}

function comoBool(v: unknown) {
  return v === true || v === "t" || v === "true" || v === 1;
}

function entero(v: unknown) {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export async function listarClientes(): Promise<Cliente[]> {
  const filas = await sql<Record<string, unknown>>(
    `select c.id, c.nombre, c.instagram, c.facebook, c.que_vende, c.palabras, c.creado,
            (select count(*) from busquedas b where b.cliente_id = c.id) as busquedas,
            (select count(*) from referencias r where r.cliente_id = c.id) as referencias,
            (select count(*) from referencias r where r.cliente_id = c.id and r.ganador) as ganadores,
            (select count(*) from series s where s.cliente_id = c.id) as series
     from clientes c order by c.nombre`,
  );
  return filas.map((f) => ({
    id: String(f.id),
    nombre: String(f.nombre),
    instagram: String(f.instagram || ""),
    facebook: String(f.facebook || ""),
    que_vende: String(f.que_vende || ""),
    palabras: comoLista(f.palabras),
    creado: String(f.creado),
    busquedas: Number(f.busquedas) || 0,
    referencias: Number(f.referencias) || 0,
    ganadores: Number(f.ganadores) || 0,
    series: Number(f.series) || 0,
  }));
}

export async function obtenerCliente(id: string) {
  const todos = await listarClientes();
  return todos.find((c) => c.id === id) || null;
}

export async function crearCliente(valor: { nombre: string; instagram: string; facebook: string; queVende: string; palabras: string[] }) {
  const id = randomUUID();
  await sql(
    `insert into clientes (id, nombre, instagram, facebook, que_vende, palabras, creado) values ($1,$2,$3,$4,$5,$6::jsonb,$7)`,
    [id, valor.nombre, valor.instagram, valor.facebook, valor.queVende, JSON.stringify(valor.palabras), hoyLima()],
  );
  return id;
}

export async function actualizarCliente(id: string, valor: { nombre: string; instagram: string; facebook: string; queVende: string; palabras: string[] }) {
  const filas = await sql<{ id: string }>(
    `update clientes set nombre=$2, instagram=$3, facebook=$4, que_vende=$5, palabras=$6::jsonb where id=$1 returning id`,
    [id, valor.nombre, valor.instagram, valor.facebook, valor.queVende, JSON.stringify(valor.palabras)],
  );
  if (!filas.length) throw new ErrorDatos("No encuentro ese cliente.");
}

export async function borrarCliente(id: string) {
  const filas = await sql<{ id: string }>(`delete from clientes where id=$1 returning id`, [id]);
  if (!filas.length) throw new ErrorDatos("No encuentro ese cliente.");
}

export async function listarBusquedas(clienteId: string): Promise<Busqueda[]> {
  const filas = await sql<Record<string, unknown>>(
    `select id, nombre, pais, palabras, creado from busquedas where cliente_id=$1 order by creado desc, nombre`,
    [clienteId],
  );
  return filas.map((f) => ({
    id: String(f.id),
    nombre: String(f.nombre),
    pais: String(f.pais),
    palabras: comoLista(f.palabras),
    creado: String(f.creado),
  }));
}

export async function crearBusqueda(clienteId: string, valor: { nombre: string; pais: string; palabras: string[] }) {
  const id = randomUUID();
  await sql(
    `insert into busquedas (id, cliente_id, nombre, pais, palabras, creado) values ($1,$2,$3,$4,$5::jsonb,$6)`,
    [id, clienteId, valor.nombre, valor.pais, JSON.stringify(valor.palabras), hoyLima()],
  );
  return id;
}

export async function borrarBusqueda(clienteId: string, id: string) {
  const filas = await sql<{ id: string }>(`delete from busquedas where id=$1 and cliente_id=$2 returning id`, [id, clienteId]);
  if (!filas.length) throw new ErrorDatos("No encuentro esa búsqueda.");
}

function filaReferencia(f: Record<string, unknown>): Referencia {
  return {
    id: String(f.id),
    anunciante: String(f.anunciante),
    library_id: String(f.library_id),
    pais: String(f.pais),
    consulta: String(f.consulta || ""),
    fecha_inicio: String(f.fecha_inicio || ""),
    fecha_revision: String(f.fecha_revision || ""),
    formato: String(f.formato || ""),
    versiones: Number(f.versiones) || 1,
    hook: String(f.hook || ""),
    oferta: String(f.oferta || ""),
    cta: String(f.cta || ""),
    notas: String(f.notas || ""),
    visto: String(f.visto || ""),
    inferido: String(f.inferido || ""),
    nivel: String(f.nivel),
    ganador: comoBool(f.ganador),
    por_que: String(f.por_que),
    por_que_texto: String(f.por_que_texto || ""),
    senales: comoLista(f.senales),
    url: String(f.url),
    origen: String(f.origen || "equipo"),
    creado: String(f.creado),
    tiene_captura: comoBool(f.tiene_captura),
  };
}

const CAMPOS_REF = `id, anunciante, library_id, pais, consulta, fecha_inicio, fecha_revision, formato, versiones,
  hook, oferta, cta, notas, visto, inferido, nivel, ganador, por_que, por_que_texto, senales, url, origen, creado,
  (captura is not null) as tiene_captura`;

export async function listarReferencias(clienteId: string) {
  const filas = await sql<Record<string, unknown>>(
    `select ${CAMPOS_REF} from referencias where cliente_id=$1 order by ganador desc, creado desc, anunciante`,
    [clienteId],
  );
  return filas.map(filaReferencia);
}

type ValorRef = {
  anunciante: string;
  libraryId: string;
  pais: string;
  consulta: string;
  fechaInicio: string;
  fechaRevision: string;
  formato: string;
  versiones: number;
  hook: string;
  oferta: string;
  cta: string;
  notas: string;
  visto: string;
  inferido: string;
  nivel: string;
  ganador: boolean;
  porQue: string;
  porQueTexto: string;
  senales: string[];
  url: string;
};

export async function crearReferencia(
  clienteId: string,
  valor: ValorRef,
  imagen: { bytes: Uint8Array; mime: string } | null,
  origen = "equipo",
) {
  const marca = origen === "bot" ? "bot" : "equipo";
  const id = randomUUID();
  await sql(
    `insert into referencias (
      id, cliente_id, anunciante, library_id, pais, consulta, fecha_inicio, fecha_revision, formato, versiones,
      hook, oferta, cta, notas, visto, inferido, nivel, ganador, por_que, por_que_texto, senales, url, origen, creado,
      captura, captura_mime
    ) values (
      $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21::jsonb,$22,$23,$24,$25,$26
    )`,
    [
      id, clienteId, valor.anunciante, valor.libraryId, valor.pais, valor.consulta, valor.fechaInicio, valor.fechaRevision,
      valor.formato, valor.versiones, valor.hook, valor.oferta, valor.cta, valor.notas, valor.visto, valor.inferido,
      valor.nivel, valor.ganador, valor.porQue, valor.porQueTexto, JSON.stringify(valor.senales), valor.url, marca, hoyLima(),
      imagen?.bytes ?? null, imagen?.mime ?? "",
    ],
  );
  return id;
}

export async function actualizarReferencia(
  clienteId: string,
  id: string,
  valor: ValorRef,
  imagen: { bytes: Uint8Array; mime: string } | null,
  quitar: boolean,
) {
  const filas = await sql<{ id: string }>(
    `update referencias set anunciante=$3, library_id=$4, pais=$5, consulta=$6, fecha_inicio=$7, fecha_revision=$8,
      formato=$9, versiones=$10, hook=$11, oferta=$12, cta=$13, notas=$14, visto=$15, inferido=$16, nivel=$17,
      ganador=$18, por_que=$19, por_que_texto=$20, senales=$21::jsonb, url=$22
     where id=$1 and cliente_id=$2 returning id`,
    [
      id, clienteId, valor.anunciante, valor.libraryId, valor.pais, valor.consulta, valor.fechaInicio, valor.fechaRevision,
      valor.formato, valor.versiones, valor.hook, valor.oferta, valor.cta, valor.notas, valor.visto, valor.inferido,
      valor.nivel, valor.ganador, valor.porQue, valor.porQueTexto, JSON.stringify(valor.senales), valor.url,
    ],
  );
  if (!filas.length) throw new ErrorDatos("No encuentro esa ficha.");
  if (imagen || quitar) {
    await sql(`update referencias set captura=$3, captura_mime=$4 where id=$1 and cliente_id=$2`, [
      id, clienteId, imagen?.bytes ?? null, imagen?.mime ?? "",
    ]);
  }
}

export async function borrarReferencia(clienteId: string, id: string) {
  const filas = await sql<{ id: string }>(`delete from referencias where id=$1 and cliente_id=$2 returning id`, [id, clienteId]);
  if (!filas.length) throw new ErrorDatos("No encuentro esa ficha.");
}

export async function obtenerCaptura(id: string) {
  const filas = await sql<{ captura: Uint8Array | Buffer | string | null; captura_mime: string }>(
    `select captura, captura_mime from referencias where id=$1`,
    [id],
  );
  const fila = filas[0];
  if (!fila || fila.captura == null) return null;
  let bytes: Uint8Array | null = null;
  const crudo = fila.captura as unknown;
  if (crudo instanceof Uint8Array) bytes = crudo;
  else if (typeof crudo === "string" && crudo.startsWith("\\x")) bytes = Uint8Array.from(Buffer.from(crudo.slice(2), "hex"));
  if (!bytes?.length) return null;
  return { bytes, mime: String(fila.captura_mime || "") };
}

export async function listarSeries(clienteId: string): Promise<Serie[]> {
  const filas = await sql<Record<string, unknown>>(
    `select id, nombre, plataforma, pais, consulta, status, filters, frecuencia, min_dias, origen, creado
     from series where cliente_id=$1 order by creado desc, nombre`,
    [clienteId],
  );
  return filas.map((f) => ({
    id: String(f.id),
    nombre: String(f.nombre),
    plataforma: String(f.plataforma),
    pais: String(f.pais),
    consulta: String(f.consulta),
    status: String(f.status),
    filters: String(f.filters),
    frecuencia: String(f.frecuencia),
    min_dias: Number(f.min_dias) || 14,
    origen: String(f.origen || "equipo"),
    creado: String(f.creado),
  }));
}

export async function obtenerSerie(clienteId: string, id: string) {
  const series = await listarSeries(clienteId);
  return series.find((s) => s.id === id) || null;
}

export async function crearSerie(clienteId: string, valor: {
  nombre: string; consulta: string; pais: string; plataforma: string; minDias: number; filters: string; status: string; frecuencia: string;
}) {
  const id = randomUUID();
  await sql(
    `insert into series (id, cliente_id, nombre, plataforma, pais, consulta, status, filters, frecuencia, min_dias, origen, creado)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'equipo',$11)`,
    [id, clienteId, valor.nombre, valor.plataforma, valor.pais, valor.consulta, valor.status, valor.filters, valor.frecuencia, valor.minDias, hoyLima()],
  );
  return id;
}

export async function actualizarMinDias(clienteId: string, id: string, minDias: number) {
  const filas = await sql<{ id: string }>(
    `update series set min_dias=$3 where id=$1 and cliente_id=$2 returning id`,
    [id, clienteId, minDias],
  );
  if (!filas.length) throw new ErrorDatos("No encuentro esa serie.");
}

export async function borrarSerie(clienteId: string, id: string) {
  const filas = await sql<{ id: string }>(`delete from series where id=$1 and cliente_id=$2 returning id`, [id, clienteId]);
  if (!filas.length) throw new ErrorDatos("No encuentro esa serie.");
}

export async function listarCortes(serieId: string): Promise<Corte[]> {
  const filas = await sql<Record<string, unknown>>(
    `select c.id, c.fecha, c.total_estimado, c.coverage, c.coverage_note, a.ad_id, a.marca, a.titulo, a.inicio, a.url
     from cortes c left join anuncios_corte a on a.corte_id = c.id
     where c.serie_id=$1 order by c.fecha, a.ad_id`,
    [serieId],
  );
  const mapa = new Map<string, Corte>();
  for (const f of filas) {
    let corte = mapa.get(String(f.id));
    if (!corte) {
      corte = {
        id: String(f.id),
        fecha: String(f.fecha),
        total_estimado: entero(f.total_estimado),
        coverage: String(f.coverage),
        coverage_note: String(f.coverage_note || ""),
        anuncios: [],
      };
      mapa.set(corte.id, corte);
    }
    if (f.ad_id) {
      corte.anuncios.push({
        ad_id: String(f.ad_id),
        marca: String(f.marca || ""),
        titulo: String(f.titulo || ""),
        inicio: String(f.inicio || ""),
        url: String(f.url || ""),
      });
    }
  }
  return [...mapa.values()];
}

export async function crearCorte(serieId: string, valor: {
  fecha: string; coverage: string; total: number | null; nota: string; ads: { id: string; marca: string; titulo: string; url: string; inicio: string }[];
}) {
  const id = randomUUID();
  await sql(
    `insert into cortes (id, serie_id, fecha, total_estimado, coverage, coverage_note) values ($1,$2,$3,$4,$5,$6)`,
    [id, serieId, valor.fecha, valor.total, valor.coverage, valor.nota],
  );
  try {
    for (const ad of valor.ads) {
      await sql(
        `insert into anuncios_corte (id, corte_id, ad_id, marca, titulo, inicio, url) values ($1,$2,$3,$4,$5,$6,$7)`,
        [randomUUID(), id, ad.id, ad.marca, ad.titulo, ad.inicio, ad.url],
      );
    }
  } catch (error) {
    await sql(`delete from cortes where id = $1`, [id]);
    throw error;
  }
  return id;
}

export async function borrarCorte(serieId: string, id: string) {
  const filas = await sql<{ id: string }>(`delete from cortes where id=$1 and serie_id=$2 returning id`, [id, serieId]);
  if (!filas.length) throw new ErrorDatos("No encuentro ese corte.");
}
