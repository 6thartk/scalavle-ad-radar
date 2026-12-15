import type { Metadata } from "next";
import { obtenerCliente } from "./datos";
import { sesionValida } from "./sesion";

export async function tituloCliente(id: string, seccion: string): Promise<Metadata> {
  if (!(await sesionValida())) return { title: "SCALAVLE · Radar de anuncios" };
  const cliente = await obtenerCliente(id);
  return { title: cliente ? `${seccion} · ${cliente.nombre}` : "SCALAVLE" };
}
