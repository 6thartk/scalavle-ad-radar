import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { cargaWebhook, enlaceMarcaValido, firmarEntrega, tokenBotCoincide, validarCierre, validarHallazgos, validarPedido, validarResumen } from "../../src/lib/bot.mjs";
import { MENSAJE_SIN_ANALISIS, configuracionAnalisis } from "../../src/lib/config.mjs";
import { leerTextoLimitado } from "../../src/lib/cuerpo.mjs";
import { claveDeIntento } from "../../src/lib/limite.mjs";
import { entregarAnalisis } from "../../src/lib/webhook.mjs";

test("la puerta no usa una dirección que el cliente pueda fijar", () => {
  const src = readFileSync(new URL("../../app/api/entrar/route.ts", import.meta.url), "utf8");
  assert.equal(/x-forwarded-for/i.test(src), false);
  assert.equal(/CLAVE_PUERTA/.test(src), false);
  const propia = claveDeIntento("ab".repeat(16));
  assert.equal(propia.nueva, false);
  assert.equal(claveDeIntento("otra-cosa").nueva, true);
  const config = readFileSync(new URL("../../src/lib/config.mjs", import.meta.url), "utf8");
  assert.equal(config.includes("https://"), false);
});

test("el cuerpo se corta aunque no venga Content-Length", async () => {
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array(50));
      controller.close();
    },
  });
  const req = new Request("https://local.test/datos", { method: "POST", body: stream, duplex: "half" });
  await assert.rejects(() => leerTextoLimitado(req, 10), /demasiado grande/);
});

test("la firma del webhook es t y hmac del cuerpo crudo", () => {
  const cuerpo = JSON.stringify({ job_id: "1" });
  const firma = firmarEntrega(cuerpo, "secreto-de-prueba", 1700000000);
  const v1 = createHmac("sha256", "secreto-de-prueba").update(`1700000000.${cuerpo}`).digest("hex");
  assert.equal(firma, `t=1700000000,v1=${v1}`);
});

test("el token del bot no es el código del equipo", () => {
  const previo = process.env.RADAR_BOT_TOKEN;
  process.env.RADAR_BOT_TOKEN = "token-bot";
  try {
    assert.equal(tokenBotCoincide("Bearer token-bot"), true);
    assert.equal(tokenBotCoincide("Bearer token-bo"), false);
    assert.equal(tokenBotCoincide("token-bot"), false);
    assert.equal(tokenBotCoincide(""), false);
  } finally {
    if (previo == null) delete process.env.RADAR_BOT_TOKEN;
    else process.env.RADAR_BOT_TOKEN = previo;
  }
});

test("el enlace de marca solo es Instagram o Facebook", () => {
  assert.equal(enlaceMarcaValido("https://www.instagram.com/future.dreams/"), "https://www.instagram.com/future.dreams/");
  assert.equal(enlaceMarcaValido("https://facebook.com.example/marca"), "");
  assert.equal(enlaceMarcaValido("javascript:alert(1)"), "");
  const pedido = validarPedido({ enlace: "https://instagram.com/intepa", pais: "pe", notas: "telas" });
  assert.equal(pedido.ok, true);
  assert.equal(pedido.valor.pais, "PE");
});

test("el resumen y el cierre se validan", () => {
  const resumen = validarResumen({ resumen: "Vende joggers.", palabras: ["jogger"], conteos: { jogger: 12 } });
  assert.equal(resumen.ok, true);
  assert.equal(validarResumen({ resumen: "", palabras: ["a"], conteos: {} }).ok, false);
  assert.equal(validarCierre({ estado: "fallido" }).ok, false);
  assert.equal(validarCierre({ estado: "fallido", error: "No cargó." }).valor.estado, "fallido");
  const hallazgos = validarHallazgos({
    patrones: [{ titulo: "Precio", detalle: "Se ve en el título." }],
    pruebas: [{ control: "Prenda", variante: "Precio", indicador: "Pedidos pagados" }],
  });
  assert.equal(hallazgos.ok, true);
});

test("sin las tres variables https no hay envío", () => {
  const previo = {
    hook: process.env.RADAR_WEBHOOK_URL,
    base: process.env.RADAR_PUBLIC_BASE_URL,
    token: process.env.RADAR_BOT_TOKEN,
  };
  delete process.env.RADAR_WEBHOOK_URL;
  delete process.env.RADAR_PUBLIC_BASE_URL;
  delete process.env.RADAR_BOT_TOKEN;
  try {
    assert.equal(configuracionAnalisis(), null);
    assert.equal(MENSAJE_SIN_ANALISIS, "El análisis automático no está configurado");
    process.env.RADAR_WEBHOOK_URL = "http://hooks.ejemplo.test/analisis";
    process.env.RADAR_PUBLIC_BASE_URL = "https://radar.ejemplo.test";
    process.env.RADAR_BOT_TOKEN = "token";
    assert.equal(configuracionAnalisis(), null);
    process.env.RADAR_WEBHOOK_URL = "https://hooks.ejemplo.test/analisis";
    process.env.RADAR_PUBLIC_BASE_URL = "nota-una-url";
    assert.equal(configuracionAnalisis(), null);
    process.env.RADAR_PUBLIC_BASE_URL = "https://radar.ejemplo.test/";
    const cfg = configuracionAnalisis();
    assert.ok(cfg);
    assert.equal(cfg.webhook, "https://hooks.ejemplo.test/analisis");
    assert.equal(cfg.base, "https://radar.ejemplo.test");
  } finally {
    for (const [clave, valor] of [
      ["RADAR_WEBHOOK_URL", previo.hook],
      ["RADAR_PUBLIC_BASE_URL", previo.base],
      ["RADAR_BOT_TOKEN", previo.token],
    ]) {
      if (valor == null) delete process.env[clave];
      else process.env[clave] = valor;
    }
  }
});

test("la carga del webhook trae la base de resultados y va firmada", async () => {
  const carga = cargaWebhook(
    { id: "job-1", cliente_id: "future-dreams", enlace_marca: "https://instagram.com/marca", pais: "PE", notas: "" },
    "Future Dreams",
    "https://radar.ejemplo.test/",
  );
  assert.deepEqual(Object.keys(carga).sort(), ["brand_link", "client_id", "client_name", "country", "job_id", "notes", "results_api_base"].sort());
  assert.equal(carga.results_api_base, "https://radar.ejemplo.test");
  let visto = null;
  await entregarAnalisis(carga, {
    secreto: "secreto-de-prueba",
    url: "https://hooks.ejemplo.test/analisis",
    ahora: 1700000000,
    fetchImpl: async (url, init) => {
      visto = { url, init };
      return { ok: true };
    },
  });
  const crudo = JSON.stringify(carga);
  assert.equal(visto.init.headers["X-Radar-Signature"], firmarEntrega(crudo, "secreto-de-prueba", 1700000000));
  assert.equal(visto.init.body, crudo);
});
