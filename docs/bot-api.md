# API para el bot de análisis

El equipo pulsa **Analizar** en un cliente. La app crea un trabajo y envía un POST firmado a `RADAR_WEBHOOK_URL`. `results_api_base` es `RADAR_PUBLIC_BASE_URL`. Las dos tienen que ser `https`, y también hace falta `RADAR_BOT_TOKEN`. Si falta cualquiera, el formulario queda deshabilitado con «El análisis automático no está configurado» y no se envía nada.

Esa URL no es un secreto. El secreto sí lo es: `RADAR_BOT_TOKEN`. No lo escribas en el repositorio. El bot lo usa para dos cosas: comprobar `X-Radar-Signature` en el encargo que recibe, y llamar a esta API con `Authorization: Bearer`.

La firma del encargo es `X-Radar-Signature: t=<segundos unix>,v1=<hex>`. `v1` es HMAC-SHA256, en hexadecimal, de la cadena `"<t>.<cuerpo crudo>"`, con `RADAR_BOT_TOKEN` como clave. El cuerpo es el JSON tal como se envió, sin reformatear.

```json
{
  "job_id": "uuid",
  "client_id": "future-dreams",
  "client_name": "Future Dreams",
  "brand_link": "https://instagram.com/marca",
  "country": "PE",
  "notes": "",
  "results_api_base": "https://radar.ejemplo.test"
}
```

`results_api_base` es el valor de `RADAR_PUBLIC_BASE_URL`, sin barra final. Las rutas de abajo cuelgan de esa base. Esta API no usa el código de acceso del equipo.

Sustituye `$BASE`, `$JOB` y `$RADAR_BOT_TOKEN`. El token va en el entorno del bot, no en el comando que se archive.

## Marcar en proceso

`POST /api/bot/trabajos/{job_id}/estado`

```bash
curl -s -X POST "$BASE/api/bot/trabajos/$JOB/estado" \
  -H "Authorization: Bearer $RADAR_BOT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"estado":"en_proceso"}'
```

## Resumen, palabras y conteos

`POST /api/bot/trabajos/{job_id}/resumen`

`conteos` son totales estimados anotados por búsqueda. No se suman entre sí y no miden gasto.

```bash
curl -s -X POST "$BASE/api/bot/trabajos/$JOB/resumen" \
  -H "Authorization: Bearer $RADAR_BOT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"resumen":"Vende pantalones y joggers por web.","palabras":["jogger","pantalón baggy"],"conteos":{"jogger":40,"pantalón baggy":66}}'
```

## Anuncios ganadores

`POST /api/bot/trabajos/{job_id}/referencias`

Hasta 25 fichas. Entran en el registro del cliente. `nivel` es `video`, `imagen`, `primer cuadro` o `metadatos`. Con `metadatos` no envíes formato, hook ni CTA. El hook solo vale con `video`. `senales` puede incluir `dias_activo`, `numero_versiones`, `varias_copias`, `oferta_repetida` y `formato_repetido`. Hace falta `por_que_texto` o al menos una señal. Son señales públicas, no ventas.

```bash
curl -s -X POST "$BASE/api/bot/trabajos/$JOB/referencias" \
  -H "Authorization: Bearer $RADAR_BOT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"anuncios":[{"anunciante":"Otra marca","library_id":"1184044634376546","pais":"PE","consulta":"jogger","fecha_inicio":"2026-12-01","nivel":"metadatos","ganador":true,"senales":["dias_activo"],"por_que_texto":"El título muestra un pack con precio.","visto":"El título trae el precio.","inferido":"Podría servir como pack.","oferta":"2 joggers x S/100","versiones":1}]}'
```

## Patrones y pruebas

`POST /api/bot/trabajos/{job_id}/hallazgos`

```bash
curl -s -X POST "$BASE/api/bot/trabajos/$JOB/hallazgos" \
  -H "Authorization: Bearer $RADAR_BOT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"patrones":[{"titulo":"Precio en la apertura","detalle":"Dos anunciantes muestran el precio en el título."}],"pruebas":[{"control":"Apertura con la prenda","variante":"Apertura con el precio del pack","indicador":"Pedidos pagados"}]}'
```

## Cerrar

`POST /api/bot/trabajos/{job_id}/cerrar`

`listo` no lleva motivo. `fallido` sí.

```bash
curl -s -X POST "$BASE/api/bot/trabajos/$JOB/cerrar" \
  -H "Authorization: Bearer $RADAR_BOT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"estado":"listo"}'
```

```bash
curl -s -X POST "$BASE/api/bot/trabajos/$JOB/cerrar" \
  -H "Authorization: Bearer $RADAR_BOT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"estado":"fallido","error":"La biblioteca no cargó."}'
```

Un análisis `listo` o `fallido` rechaza más escrituras. El equipo solo puede reintentar uno `fallido`, y eso vuelve a enviar el webhook.
