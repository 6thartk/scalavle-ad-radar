import Link from "next/link";
import { exigirPagina } from "@/src/lib/sesion";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await exigirPagina();
  return (
    <>
      <a className="skip" href="#contenido">Saltar al contenido</a>
      <header className="topbar">
        <div className="marca">
          <Link href="/"><strong><i />SCALAVLE</strong></Link>
          <span>Radar de anuncios</span>
        </div>
        <nav>
          <Link href="/">Clientes</Link>
          <form action="/api/salir" method="post"><button type="submit">Salir</button></form>
        </nav>
      </header>
      <main id="contenido">{children}</main>
    </>
  );
}
