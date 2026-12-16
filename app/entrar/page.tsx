import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { codigoConfigurado } from "@/src/lib/gate.mjs";
import { sesionValida } from "@/src/lib/sesion";
import { EntrarForm } from "@/src/ui/Entrar";

export const metadata: Metadata = { title: "Código de acceso · SCALAVLE" };

export default async function EntrarPage() {
  let dentro = false;
  try {
    dentro = await sesionValida();
  } catch {
    dentro = false;
  }
  if (dentro) redirect("/");
  return <EntrarForm listo={codigoConfigurado()} />;
}
