import Link from "next/link";

export default function NoEncontrado() {
  return (
    <div className="contenido">
      <h1>No encuentro esa página</h1>
      <p><Link href="/">Volver a los clientes</Link></p>
    </div>
  );
}
