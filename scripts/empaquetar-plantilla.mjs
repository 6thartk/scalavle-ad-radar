import { readFileSync, writeFileSync } from "node:fs";

const html = readFileSync("scripts/informe.html", "utf8");
writeFileSync(
  "src/lib/plantilla-informe.ts",
  `// Generado desde scripts/informe.html. No lo edites a mano.\nexport const PLANTILLA_INFORME = ${JSON.stringify(html)};\n`,
);
