import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { analizarSerie } from "../../src/lib/analisis.mjs";
import { enlaces, enlaceRed } from "../../src/lib/enlaces.mjs";
import { muestraYNotas } from "../../src/lib/exportar.mjs";
import { fecha, hoyLima } from "../../src/lib/fechas.mjs";
import { expiraEn, firmar, leerFirma } from "../../src/lib/firma.mjs";
import { codigoCoincide } from "../../src/lib/gate.mjs";
import { validarImagen } from "../../src/lib/imagen.mjs";
import { anotarFallo, bloqueado, reiniciarIntentos } from "../../src/lib/limite.mjs";
import { origenPermitido } from "../../src/lib/origen.mjs";
import { motivoVisible, validarReferencia } from "../../src/lib/referencia.mjs";
import { validarCorte } from "../../src/lib/registro.mjs";
import { enlace, historial, normalizar } from "../../src/lib/scout.mjs";

test("enlaces de biblioteca conservan el país y la palabra", () => {
  const e = enlaces("pe", "pantalón baggy");
  const u = new URL(e.meta);
  assert.equal(u.origin + u.pathname, "https://www.facebook.com/ads/library/");
  assert.equal(u.searchParams.get("active_status"), "active");
  assert.equal(u.searchParams.get("ad_type"), "all");
  assert.equal(u.searchParams.get("country"), "PE");
  assert.equal(u.searchParams.get("search_type"), "keyword_unordered");
  assert.equal(u.searchParams.get("media_type"), "all");
  assert.equal(u.searchParams.get("q"), "pantalón baggy");
  assert.equal(e.tiktok, "https://ads.tiktok.com/business/creativecenter/inspiration/topads/pc/en");
  assert.equal(e.pinterest, "https://ads.pinterest.com/ads-repository/");
  assert.equal(e.youtube, "https://adstransparency.google.com/");
  assert.equal(e.youtubeMejores, "https://business.google.com/en-all/ad-solutions/youtube-ads/best-ads/");
  const trampas = new URL(enlaces("PE", "a&country=US").meta);
  assert.equal(trampas.searchParams.get("country"), "PE");
  assert.equal(trampas.searchParams.get("q"), "a&country=US");
});

test("las redes solo aceptan el dominio oficial", () => {
  assert.equal(enlaceRed("@future.dreams", "instagram"), "https://instagram.com/future.dreams");
  assert.equal(enlaceRed("javascript:alert(1)", "instagram"), "");
  assert.equal(enlaceRed("https://facebook.com.example.org/x", "facebook"), "");
  assert.equal(enlaceRed("https://www.facebook.com/intepa", "facebook").includes("facebook.com"), true);
});

test("la fecha de Lima coincide con el ejemplo del kit", () => {
  assert.equal(fecha(1797300257), "2026-12-14");
  assert.equal(hoyLima(new Date("2026-12-15T18:00:00Z")), "2026-12-15");
});

test("el motivo de ganador recalcula los días y no estima ventas", () => {
  const texto = motivoVisible(
    {
      fecha_inicio: "2026-12-01",
      senales: ["dias_activo", "numero_versiones"],
      por_que_texto: "El título muestra un pack.",
      versiones: 3,
    },
    "2026-12-15",
  );
  assert.match(texto, /Lleva 14 días/);
  assert.match(texto, /Número de versiones: 3/);
  assert.match(texto, /no estima ventas/);
});

test("metadatos no admite formato ni hook", () => {
  const malo = validarReferencia({
    anunciante: "Otra marca",
    library_id: "1184044634376546",
    nivel: "metadatos",
    formato: "Video vertical",
    por_que_texto: "Se ve el título.",
    hoy: "2026-12-15",
  });
  assert.equal(malo.ok, false);
  const sinMotivo = validarReferencia({
    anunciante: "Otra marca",
    library_id: "1184044634376546",
    nivel: "metadatos",
    hoy: "2026-12-15",
  });
  assert.equal(sinMotivo.ok, false);
  const video = validarReferencia({
    anunciante: "Otra marca",
    library_id: "1184044634376546",
    nivel: "video",
    hook: "El pantalón entra en plano en el primer segundo.",
    formato: "Video vertical de 15 s",
    senales: ["varias_copias"],
    hoy: "2026-12-15",
  });
  assert.equal(video.ok, true);
  assert.equal(video.valor.url, "https://www.facebook.com/ads/library/?id=1184044634376546");
  assert.match(video.valor.porQue, /varias copias/i);
  const cuadro = validarReferencia({
    anunciante: "Otra marca",
    library_id: "1184044634376546",
    nivel: "primer cuadro",
    hook: "Gira",
    por_que_texto: "Solo vi la miniatura.",
    hoy: "2026-12-15",
  });
  assert.equal(cuadro.ok, false);
});

test("la muestra exportada cabe en el esquema y marca al ganador", () => {
  const ref = validarReferencia({
    anunciante: "Silent Control",
    library_id: "1184044634376546",
    nivel: "metadatos",
    oferta: "2 polos + 2 joggers x S/100",
    fecha_inicio: "2026-12-01",
    consulta: "jogger",
    visto: "El título trae precio.",
    inferido: "Podría servir como pack.",
    senales: ["dias_activo"],
    ganador: true,
    hoy: "2026-12-15",
  }).valor;
  const fila = {
    ...ref,
    library_id: ref.libraryId,
    fecha_inicio: ref.fechaInicio,
    fecha_revision: ref.fechaRevision,
    por_que_texto: ref.porQueTexto,
    por_que: ref.porQue,
  };
  const { muestra, notas } = muestraYNotas([fila], "2026-12-15");
  assert.equal(muestra[0].platform, "Meta");
  assert.equal(muestra[0].country, "PE");
  assert.equal(muestra[0].ads[0].id, "1184044634376546");
  assert.equal(muestra[0].ads[0].ad_snapshot_url, "https://www.facebook.com/ads/library/?id=1184044634376546");
  assert.equal(muestra[0].ads[0].ganador, true);
  assert.match(muestra[0].ads[0].por_que_ganador, /14 días/);
  assert.equal(notas["Meta:PE:1184044634376546"].visual.nivel, "metadatos");
  assert.equal(notas["Meta:PE:1184044634376546"].visual.formato, undefined);
  assert.equal(notas["Meta:PE:1184044634376546"].dias_desde_inicio, 14);
  const cortes = normalizar(muestra);
  assert.equal(cortes[0].rows[0].brand, "Silent Control");
});

test("el seguimiento semanal respeta el mínimo de días", () => {
  const anuncio = (id, marca) => ({ ad_id: id, marca, titulo: marca, inicio: "2026-12-01", url: `https://www.facebook.com/ads/library/?id=${id}` });
  const serie = {
    plataforma: "Meta",
    pais: "PE",
    consulta: "pantalón baggy",
    status: "ACTIVE",
    filters: "límite 25 · activos",
    min_dias: 14,
  };
  const base = [anuncio("111111", "Cosmos"), anuncio("222222", "Meur"), anuncio("333333", "Fearless")];
  const cortes = [
    { fecha: "2026-12-01", total_estimado: 48, coverage: "consultado", coverage_note: "", anuncios: base },
    { fecha: "2026-12-08", total_estimado: 57, coverage: "consultado", coverage_note: "", anuncios: [...base, anuncio("444444", "Fashion")] },
    { fecha: "2026-12-15", total_estimado: 66, coverage: "consultado", coverage_note: "", anuncios: [base[0], base[2], anuncio("555555", "FK")] },
  ];
  const r = analizarSerie(serie, cortes);
  assert.equal(r.error, "");
  assert.equal(r.historial.sostenidos.length, 2);
  assert.equal(r.historial.nuevos_en_ultimo_corte.length, 1);
  assert.equal(r.historial.no_reaparecio.length, 2);
  assert.deepEqual(r.historial.saltos, []);
  assert.equal(r.historial.proximo_corte, "2026-12-22");
  assert.equal(r.comparar.primera_observacion.length, 1);
  const amplio = analizarSerie({ ...serie, min_dias: 30 }, cortes);
  assert.deepEqual(amplio.historial.sostenidos, []);
  const conHueco = analizarSerie(serie, [
    cortes[0],
    { fecha: "2026-12-04", total_estimado: null, coverage: "pendiente", coverage_note: "No cargó", anuncios: [] },
    cortes[2],
  ]);
  assert.deepEqual(conHueco.historial.cortes_sin_datos, ["2026-12-04"]);
  assert.equal(conHueco.historial.no_reaparecio.length, 1);
});

test("un corte pendiente no acepta fichas", () => {
  const r = validarCorte(
    { fecha: "2026-12-15", coverage: "pendiente", anuncios: [{ id: "123456", marca: "X" }] },
    { plataforma: "Meta" },
  );
  assert.equal(r.ok, false);
});

test("rechaza fichas que no son https del dominio oficial", () => {
  for (const bad of ["https://facebook.com.example.org", "javascript:alert(1)", "https://facebook.com/?access_token=test"]) {
    assert.throws(() => enlace(bad, "Meta"));
  }
});

test("la firma de sesión no acepta un token alterado", () => {
  const key = "ab".repeat(32);
  const token = firmar(expiraEn(), key);
  assert.equal(leerFirma(token, key), true);
  assert.equal(leerFirma(`${token}x`, key), false);
  assert.equal(leerFirma(firmar(1, key), key, 10), false);
});

test("el código de acceso solo vive en el entorno", () => {
  const previo = process.env.SCALAVLE_RADAR_GATE;
  process.env.SCALAVLE_RADAR_GATE = "codigo-de-prueba";
  try {
    assert.equal(codigoCoincide("codigo-de-prueba"), true);
    assert.equal(codigoCoincide("otro"), false);
    assert.equal(codigoCoincide(""), false);
  } finally {
    if (previo == null) delete process.env.SCALAVLE_RADAR_GATE;
    else process.env.SCALAVLE_RADAR_GATE = previo;
  }
});

test("un origen cruzado no puede escribir", () => {
  assert.equal(origenPermitido(new Headers({ "sec-fetch-site": "same-origin" })), true);
  assert.equal(origenPermitido(new Headers({ "sec-fetch-site": "cross-site" })), false);
  assert.equal(origenPermitido(new Headers()), false);
  assert.equal(origenPermitido(new Headers({ origin: "https://ejemplo.test" })), false);
});

test("la captura tiene que ser una imagen real y pequeña", () => {
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
    "base64",
  );
  assert.equal(validarImagen(png).mime, "image/png");
  assert.equal(validarImagen(Buffer.from("GIF89aXXXX")).ok, false);
  assert.equal(validarImagen(Buffer.from("<html></html>")).ok, false);
  assert.equal(validarImagen(new Uint8Array(1_500_001)).ok, false);
});

test("demasiados códigos fallidos bloquean un rato", () => {
  reiniciarIntentos();
  for (let i = 0; i < 30; i += 1) anotarFallo("127.0.0.1", 1_000);
  assert.equal(bloqueado("127.0.0.1", 1_000), true);
  assert.equal(bloqueado("10.0.0.8", 1_000), false);
  reiniciarIntentos();
});

test("la plantilla empaquetada es la del kit", () => {
  const html = readFileSync(new URL("../../scripts/informe.html", import.meta.url), "utf8");
  const ts = readFileSync(new URL("../../src/lib/plantilla-informe.ts", import.meta.url), "utf8");
  assert.equal(ts, `// Generado desde scripts/informe.html. No lo edites a mano.\nexport const PLANTILLA_INFORME = ${JSON.stringify(html)};\n`);
});

test("historial de un solo corte no declara novedades", () => {
  const corte = normalizar({
    platform: "Meta",
    country: "PE",
    query: "tela",
    date: "2026-12-15",
    ads: [{ id: "12345678", page_name: "Telas", ad_snapshot_url: "https://www.facebook.com/ads/library/?id=12345678" }],
  });
  assert.deepEqual(historial(corte).nuevos_en_ultimo_corte, []);
});
