import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SCALAVLE · Radar de anuncios",
  description: "Búsquedas, anuncios ganadores y seguimiento semanal del equipo de medios pagos de SCALAVLE.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
