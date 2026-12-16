import Link from "next/link";

const ITEMS = [
  ["ficha", "", "Ficha"],
  ["busquedas", "/busquedas", "Búsquedas"],
  ["referencias", "/referencias", "Anuncios ganadores"],
  ["seguimiento", "/seguimiento", "Seguimiento"],
  ["analizar", "/analizar", "Analizar marca"],
] as const;

export function Subnav({ id, activo }: { id: string; activo: (typeof ITEMS)[number][0] }) {
  return (
    <nav className="subnav" aria-label="Secciones del cliente">
      {ITEMS.map(([clave, sufijo, etiqueta]) => (
        <Link key={clave} href={`/clientes/${id}${sufijo}`} aria-current={activo === clave ? "page" : undefined}>{etiqueta}</Link>
      ))}
    </nav>
  );
}
