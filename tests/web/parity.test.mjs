import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { agrupar, comparar, historial, informe, normalizar } from "../../src/lib/scout.mjs";

function python(codigo, entrada) {
  const r = spawnSync("python3", ["-c", codigo], { input: entrada, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
}

const RAW = JSON.parse(readFileSync(new URL("../../examples/meta-peru.json", import.meta.url), "utf8"));
const NOTAS = JSON.parse(readFileSync(new URL("../../examples/criterio.json", import.meta.url), "utf8"));

test("normalizar y agrupar coinciden con scout.py", () => {
  const nuestros = normalizar(RAW);
  const py = python(
    `import json,sys
sys.path.insert(0,"scripts")
import scout as s
raw=json.load(sys.stdin)
cortes=s.normalizar(raw["raw"])
grupos=s.agrupar(cortes, raw["notas"])
print(json.dumps({
  "cob": [c["coverage"] for c in cortes],
  "fecha": cortes[1]["rows"][2]["created"],
  "id": cortes[0]["rows"][0]["id"],
  "grupos": [(g["estado"], g["angulo"], [a["id"] for a in g["ads"]]) for g in grupos]
}, ensure_ascii=False))`,
    JSON.stringify({ raw: RAW, notas: NOTAS }),
  );
  assert.deepEqual(
    [nuestros.map((c) => c.coverage), nuestros[1].rows[2].created, nuestros[0].rows[0].id],
    [py.cob, py.fecha, py.id],
  );
  const grupos = agrupar(nuestros, NOTAS).map((g) => [g.estado, g.angulo, g.ads.map((a) => a.id)]);
  assert.deepEqual(grupos, py.grupos);
});

test("historial y comparar coinciden con scout.py", () => {
  const base = structuredClone(RAW[0]);
  const serie = ["2026-12-15", "2026-12-17", "2026-12-19", "2026-12-31"].map((dia, i) => {
    const c = structuredClone(base);
    c.date = dia;
    if (i === 1) c.ads = c.ads.slice(1);
    if (i === 2) {
      c.ads = [];
      c.coverage = "pendiente";
    }
    if (i === 3) c.ads = c.ads.slice(2);
    return c;
  });
  const py = python(
    `import json,sys
sys.path.insert(0,"scripts")
import scout as s
raw=json.load(sys.stdin)
cortes=[x for d in raw for x in s.normalizar(d)]
print(json.dumps({
  "h": s.historial(cortes, "interdiario", 14),
  "sem": s.historial(cortes, "semanal", 30)["sostenidos"],
  "cmp": s.comparar(cortes[:1], [cortes[1]])
}, ensure_ascii=False))`,
    JSON.stringify(serie),
  );
  const cortes = serie.map((d) => normalizar(d)[0]);
  assert.deepEqual(historial(cortes, "interdiario", 14), py.h);
  assert.deepEqual(historial(cortes, "semanal", 30).sostenidos, py.sem);
  assert.deepEqual(comparar(cortes.slice(0, 1), [cortes[1]]), py.cmp);
});

test("el informe de la app usa la misma plantilla", () => {
  const plantilla = readFileSync(new URL("../../scripts/informe.html", import.meta.url), "utf8");
  const cortes = normalizar(RAW.slice(0, 1));
  const html = informe(cortes, { "1184044634376546": { ganador: true, por_que_ganador: "Pack con precio." } }, plantilla);
  assert.match(html, /Anuncio ganador/);
  assert.match(html, /Pack con precio/);
  assert.match(html, /"ganador":true/);
});
