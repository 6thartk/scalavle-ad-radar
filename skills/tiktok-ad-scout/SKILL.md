---
name: tiktok-ad-scout
description: Investiga anuncios destacados de TikTok Top Ads, compara aperturas de video y distingue las señales públicas de las ventas.
license: MIT
---

# TikTok Top Ads

Abre [Top Ads](https://ads.tiktok.com/business/creativecenter/inspiration/topads/pc/en) en el navegador autorizado o usa fichas compartidas. Usa un término del producto, por ejemplo «baggy jeans». Comprueba el país disponible, idioma, periodo, objetivo e industria. Recoge los filtros efectivamente aplicados. Sin iniciar sesión el panel puede limitarse a cinco anuncios. Si falta el mercado solicitado no cambies de mercado sin marcarlo como referencia externa.

1. Para conversión ordena por CVR cuando esté disponible. Anota el evento si consta. Para atención revisa las tasas de vistas a 2 y 6 s. Mantén separadas métricas y objetivos. No infieras compras.
2. Abre las fichas pertinentes. Registra URL individual, marca, fecha de consulta, clasificación exacta y unidad. Si aparece una curva por segundo, empareja cada pico con lo que se ve sin afirmar causalidad. Si no ves el video marca el hook como pendiente.
3. Compara con otra pieza del mismo mercado, periodo y objetivo. Describe el patrón visual en términos propios, qué podría explicar la diferencia y qué variable probarías. TikTok selecciona las piezas de Top Ads y requiere autorización del anunciante. El conjunto no representa el mercado entero.
4. Entrega hasta tres referencias con las evidencias y limitaciones. No confundas Top Ads con la API de contenido comercial, cuya lista de países y métricas es distinta.

## Registro en el proyecto

Guarda la consulta con el esquema de examples/meta-peru.json: `platform` «TikTok», país, fecha, término, `filters` con mercado, industria, objetivo, periodo y orden y una ficha por anuncio con `id`, `page_name` y `ad_snapshot_url` del dominio oficial. Anota en `objective` el objetivo filtrado y en `signal` la clasificación tal como la publica el panel, por ejemplo «Top 10 % de CTR». No la conviertas en una tasa. Después aplica ad-visual-review a cada ficha. Si no pudiste consultar el canal, guarda el corte con `"ads": []`, `"coverage": "pendiente"` o `"sin cobertura"` y el motivo en `coverage_note`. El informe lo mostrará como canal pendiente en lugar de omitirlo. Para repetir la búsqueda en el tiempo usa ad-watchlist con una carpeta por serie.
