# Scalavle Ad Radar · Investigación de anuncios

Versión 0.1 para analizar publicidad de moda. El agente busca en las bibliotecas que tenga disponibles y prepara hipótesis para el equipo creativo. El programa local ordena sus resultados. El piloto del 15 de diciembre de 2026 usa datos públicos de Meta Perú.

## Primer uso sin programar

1. Abre el informe de examples en un navegador. En «Para probar» verás dos ideas. En «Consultar títulos, fechas y enlaces» están las fichas de origen. En la parte inferior puedes cambiar de producto, abrir un catálogo o copiar el pedido.
2. Abre skills/scalavle-ads/SKILL.md. Pega el contenido completo en un chat de Grok Bot, Claude o ChatGPT, o adjúntalo como instrucciones a un agente que pueda leer archivos. Este documento funciona por sí solo. La herramienta de búsqueda depende del acceso de cada agente. El ZIP contiene el proyecto completo y no necesita instalarse como una extensión de navegador.
3. Pide una consulta nueva con el texto siguiente.

> Usa las instrucciones de Scalavle Ads. Busca en la Biblioteca de Meta hasta seis anuncios activos de pantalón baggy en Perú. Conserva los enlaces y fechas. Agrupa ofertas repetidas, descarta productos ajenos a moda urbana y distingue lo que ves de lo que infieres. Selecciona dos ideas para una tienda que vende por web. Para cada idea propón una apertura, una demostración y una prueba de una sola variable. No accedas a mis campañas ni publiques nada.

Si tu agente abre proyectos, selecciona esta carpeta como proyecto y pídele que lea AGENTS.md o CLAUDE.md. Si permite cargar módulos individuales, conserva el nombre de carpeta de cada SKILL.md. El agente puede generar un informe en el chat aunque no disponga de Python.

## Qué se puede consultar

| Canal | Acceso propuesto | Estado de la prueba |
|---|---|---|
| Meta | Función de búsqueda en biblioteca del conector de Meta o [Biblioteca pública](https://www.facebook.com/ads/library/) | Consulta real vía conector. Seis fichas por cada una de dos búsquedas. |
| TikTok | [Top Ads](https://ads.tiktok.com/business/creativecenter/inspiration/topads/pc/en) desde el navegador del agente, o datos compartidos | Método documentado. Sin consulta de anuncios en el piloto. |
| Pinterest | [Ads Repository](https://ads.pinterest.com/ads-repository/) desde el navegador o fichas aportadas | Referencia europea. Sin consulta en el piloto. |
| YouTube | [Google Ads Transparency Center](https://adstransparency.google.com/) y [Best in Ads](https://business.google.com/en-all/ad-solutions/youtube-ads/best-ads/) | Método documentado. Sin consulta de anuncios en el piloto. |

Si el agente admite conectores MCP remotos, consulta las [instrucciones de Meta](https://www.facebook.com/business/tools/ads-mcp-server) para vincular la cuenta por el flujo oficial. El servidor anunciado es `https://mcp.facebook.com/ads`. Comprueba que la sesión dispone de la herramienta de biblioteca antes de usarla. La disponibilidad depende de la cuenta y del cliente. La [API Graph de archivo](https://developers.facebook.com/docs/graph-api/reference/ads_archive/) tiene restricciones geográficas para anuncios comerciales. No cuentes con ella para cubrir moda exclusivamente en Perú. No añadas claves a este proyecto.

La búsqueda funciona por medio del agente y su conector o navegador. Ningún archivo de este paquete instala un conector ni descarga anuncios en segundo plano. No se ha configurado ninguna tarea periódica.

## Adaptación de TubeLab

Proyecto independiente basado en la estructura de [TubeLab](https://github.com/TubeLabHQ/youtube-research-skills/tree/7ea8d6d5288e139bdf7804ee055f3fce16383779). Se conserva la licencia MIT en LICENSE. Las instrucciones están reescritas para publicidad. No se utiliza la base de datos ni la cuenta de TubeLab.

| Concepto de origen | Aplicación en este proyecto |
|---|---|
| Investigación de nicho y tendencias | scalavle-ads coordina meta-ad-scout, tiktok-ad-scout, pinterest-ad-scout y youtube-ad-scout según el mercado. |
| Análisis de estructura y apertura | ad-visual-review registra lo que se ve en cada pieza y ad-creative-brief produce hipótesis propias a partir de esa evidencia. |
| Seguimiento de nicho | ad-watchlist repite una búsqueda con frecuencia semanal, interdiaria o diaria y registra qué anuncios se sostienen. |
| Validación | ad-results analiza exclusivamente las adaptaciones propias con sus metas comerciales. |

El cociente de vistas de un canal de YouTube no se traslada a los anuncios de Meta. La prioridad editorial se basa en pertinencia, claridad de la señal y posibilidad de aislar una variable. No se calculan ventas de terceros.

## Piloto de moda urbana

El conector de Meta devolvió 526 resultados activos estimados para «polos oversize» y 66 para «pantalón baggy». Cada consulta aportó seis registros y los totales pueden solaparse. Se analizaron títulos, páginas, fechas e identificadores. No se inspeccionaron los videos, el gasto ni las conversiones. Los 12 IDs se presentan en 10 fichas. Tres de Kraniet comparten título. Cuatro sin título se mantienen separados. Se descartó una referencia de uniformes de cocina. Las dos pruebas propuestas se inspiran en las ofertas de Silent Control y Meur Style.

## Ver los anuncios, no solo los títulos

Un título muestra la oferta. No muestra cómo abre el video ni qué prenda aparece. El módulo skills/ad-visual-review hace que el agente abra la ficha pública de cada referencia y registre formato, apertura, demostración, texto en pantalla y llamada a la acción. Cada ficha lleva un nivel de evidencia.

| Nivel | Qué permite afirmar |
|---|---|
| video | Apertura de 0 a 3 s, demostración, texto y cierre. |
| imagen | Composición, texto y oferta de una pieza estática o carrusel. |
| primer cuadro | Solo el fotograma inicial. No describe la apertura. |
| metadatos | Solo título, página y fechas. La ficha queda por revisar. |

La revisión se guarda en el archivo de notas dentro de `visual` y el informe la muestra en el bloque «Lo que se ve», con una etiqueta de evidencia por ficha. El programa rechaza una apertura sin nivel video. El video de terceros no se descarga ni se guarda. El analizador de video de la agencia se reserva para las piezas propias, porque admite enlaces de Drive, Dropbox o archivos directos y no fichas de bibliotecas.

En el piloto las 10 fichas siguen en nivel metadatos. Revisarlas es el siguiente paso pendiente.

## Seguimiento automático

Una serie es una búsqueda fija que se repite con los mismos filtros. Cada corte se guarda en `seguimiento/<canal>-<país>-<consulta>/AAAA-MM-DD.json`. La carpeta seguimiento ya contiene el primer corte de las dos búsquedas del piloto.

```bash
python3 scripts/scout.py seguimiento seguimiento/meta-pe-polos-oversize --frecuencia interdiario --min-dias 14
```

| Frecuencia | Uso recomendado |
|---|---|
| semanal | Vigilancia general de una categoría. Opción por defecto. |
| interdiario | Campañas cortas y lanzamientos de un competidor. Con fecha de fin. |
| diario | Una semana de oferta puntual. |

El resultado separa `sostenidos` (siguen en la muestra tras `min-dias` o más), `nuevos_en_ultimo_corte`, `no_reaparecio`, los `saltos` entre cortes mayores que la frecuencia y la fecha del `proximo_corte`. Un corte fallido se guarda con cobertura pendiente y no cuenta como ausencia. Que un anuncio no reaparezca no prueba su baja. Para seguimiento conviene un límite de 25 fichas. Las series del piloto usan 6 y sirven de demostración.

El programa no se ejecuta solo. La repetición la hace el agente con una tarea programada. El pedido listo para copiar y las expresiones de horario están en skills/ad-watchlist. Hasta ahora no se ha programado ninguna.

## Las cuatro plataformas en un mismo informe

TikTok, Pinterest y YouTube usan el mismo esquema que Meta, con `ad_snapshot_url` del dominio oficial de cada canal. Dos campos opcionales guardan la evidencia propia de esos paneles: `objective` para el objetivo filtrado y `signal` para la clasificación tal como se publica, por ejemplo «Top 10 % de CTR». Un canal que no se pudo consultar se guarda con `"ads": []` y `coverage` en `pendiente` o `sin cobertura`, y el informe lo muestra en la cabecera en lugar de omitirlo. El ejemplo declara así los tres canales que el piloto no consultó.

```json
{"platform": "TikTok", "country": "PE", "date": "2026-12-16", "query": "baggy jeans", "filters": "Industria moda · objetivo conversiones · 30 días",
 "ads": [{"id": "ID-de-la-ficha", "page_name": "Marca", "objective": "Conversiones", "signal": "Top 10 % de CTR",
          "ad_snapshot_url": "https://ads.tiktok.com/business/creativecenter/topads/ID-de-la-ficha/pc/en"}]}
```

El bloque anterior ilustra el formato y no contiene datos reales.

## Reproducir y ampliar

Con Python 3.10 o posterior, desde la raíz del proyecto, sin paquetes adicionales

```bash
python3 scripts/scout.py informe examples/meta-peru.json --notas examples/criterio.json --salida mi-informe.html
python3 -m unittest discover -s tests -v
```

Para usar otra muestra guarda un JSON con un objeto por consulta o una lista de objetos del mismo día. Usa examples/meta-peru.json como plantilla. El campo `platform` admite Meta, TikTok, Pinterest o YouTube. Introduce país ISO de dos letras, fecha de consulta, término, estado aplicado y, en `filters`, orden, límite, fuente, periodo y objetivo. Incorpora `ads` y el total estimado si está disponible. También se admite `results` como objeto o cadena JSON con esos campos. Usa ID como texto para conservar la precisión.

En cada anuncio se necesitan `id`, `page_name` y `ad_snapshot_url` con la ficha oficial pública sin credenciales. Se admiten `page_id`, `ad_creation_time`, `ad_delivery_start_time`, `ad_creative_link_title` y `ad_creative_body`. Usa fechas YYYY-MM-DD o segundos Unix, convertidos a fecha de Lima. Para otras plataformas el agente debe pasar la ficha a este esquema común. Mantén los datos de cada objetivo por separado. No introduzcas porcentajes si solo dispones de puestos en una clasificación.

El archivo de notas es opcional y editorial. Usa como clave `Meta:PE:ID` o el equivalente por canal y país. Para el ejemplo de Meta se acepta el ID simple. Cada grupo toma una nota con `estado` (probar, revisar o descartar), `angulo`, `motivo` y `prueba`. Sin notas, todo queda por revisar. No reemplaces las notas de una búsqueda por las de otra. Cambiar el campo de búsqueda del HTML prepara un enlace o pedido nuevo y conserva el informe que ya está abierto.

Para comparar dos observaciones utiliza un archivo por fecha con una sola búsqueda y los mismos filtros, en orden cronológico. Para evaluar resultados usa solo un corte de una pieza propia, con metas y mínimos del cliente y compras pagadas. Ejemplo numérico ficticio

```bash
python3 scripts/scout.py comparar anterior.json actual.json
python3 scripts/scout.py evaluar --gasto 200 --compras 12 --valor 1000 --cpa-max 20 --roas-min 3 --min-compras 10 --min-gasto 150 --cerrado
```

Omite `--cerrado` si el intervalo de atribución aún no terminó. Las metas de ejemplo no son recomendaciones. El resultado describe el periodo y no estima margen ni causalidad. El HTML contiene los datos de entrada, por lo que conviene mantener separadas las fichas públicas y la información de clientes.

## Fuentes adicionales

- [Cómo interpretar TikTok Top Ads](https://ads.tiktok.com/resources/help/article/how-to-use-the-top-ads-dashboard)
- [Informe de Pinterest sobre el alcance del repositorio europeo](https://help.pinterest.com/sites/default/files/dsa/Pinterest-2025-DSA-Systemic-Risk-Assessment-and-Mitigation-Report.pdf#page=15)
- [Metodología de YouTube’s Best in Ads](https://support.google.com/google-ads/answer/15609949?hl=en)

## Aplicación del equipo

La aplicación web en español es para el equipo de medios pagos. Comparte clientes, búsquedas, anuncios ganadores y el seguimiento semanal. No consulta la Biblioteca de Meta ni descarga videos: arma los enlaces públicos y guarda lo que el equipo anota. Los datos viven en la base del servidor.

En local, con Node.js 22:

```bash
npm install
npm test
SCALAVLE_RADAR_GATE='un-codigo-solo-en-tu-entorno' npm run dev
```

El código de acceso se define en el entorno del proceso. No lo guardes en el repositorio. Sin esa variable la aplicación permanece cerrada. En el alojamiento, el valor lo genera la publicación.

Future Dreams e Intepa Perú quedan como clientes de ejemplo. Las fichas y la serie de pantalón baggy usan la muestra pública del repositorio para enseñar el seguimiento; no son una consulta nueva.

Analizar marca envía el enlace a un bot y recibe el resultado por la API descrita en docs/bot-api.md. El token de ese canal es `RADAR_BOT_TOKEN` y no se guarda en el repositorio.
