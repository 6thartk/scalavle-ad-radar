import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  outputFileTracingIncludes: {
    "/api/clientes/[id]/informe": ["./scripts/informe.html"],
  },
};

export default nextConfig;
