---
name: meta-ad-scout
description: Busca anuncios comerciales públicos de Meta por país, palabra clave o página. Sirve para priorizar referencias de Facebook e Instagram.
license: MIT
---

# Muestra de Meta

1. Fija país, fecha y categoría. Para un producto local empieza por el término coloquial y una consulta corta. Para una marca, comprueba el ID de página en su ficha.
2. Si existe, usa la búsqueda de biblioteca del conector de Meta, con una muestra pequeña. Para «polos oversize», envía los campos que admita de `{"search_terms":"polos oversize","countries":["PE"],"ad_type":"ALL","ad_active_status":"ACTIVE","limit":6}`. Para páginas usa `page_ids`. No llames a funciones de edición. No hagas extracción masiva. Alternativa pública [Biblioteca](https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=PE&media_type=all&q=polos%20oversize&search_type=keyword_unordered). Comprueba los filtros tras abrirla.
3. Si la respuesta incluye `results` en texto JSON, decodifícala. Guarda la lista `ads` y `estimated_total_count` sin sumarla a otras consultas. Conserva IDs largos como texto. Descarta credenciales de los enlaces. Usa el enlace de biblioteca proporcionado o una ficha pública basada en el ID confirmado. Abre cada ficha y aplica ad-visual-review. Las fichas sin título no se pueden valorar sin ver la pieza.
4. Registra por separado `ad_creation_time` y `ad_delivery_start_time`. Convierte segundos Unix a la hora del mercado, identifica la zona y conserva la fecha original. El filtro activo describe el estado al consultar. Sin intervalo observado, no cuantifiques continuidad.
5. Agrupa por página y título no vacío normalizado. Un mismo título con tres IDs aporta una hipótesis textual. Describe por separado cambios visuales solo si los comprobaste. Separa alcance general, coincidencias pertinentes y descartes. Devuelve título, texto si existe, página, fechas, enlace y qué probar. Informa total estimado y número inspeccionado.
6. Si estás en el proyecto, guarda cada respuesta con los campos `platform`, `country`, `date`, `status`, `query` y los datos del conector como en examples/meta-peru.json. Ejecuta scripts/scout.py según el README. Si no hay acceso, entrega la búsqueda reproducible y especifica que faltan resultados verificables.
7. Para vigilar una búsqueda en el tiempo guarda el corte en una carpeta de seguimiento con límite 25 y sigue ad-watchlist.
