---
name: youtube-ad-scout
description: Busca anuncios de YouTube mediante Google Ads Transparency Center y YouTube’s Best in Ads. Separa videos orgánicos de anuncios.
license: MIT
---

# YouTube de pago

- Si hay marcas, busca nombre o dominio en [Google Ads Transparency Center](https://adstransparency.google.com/). Revisa fechas, país, anunciante, soporte y formato. Confirma YouTube en la ficha o filtro aplicado. Clasifica como Google Video pendiente de confirmar si falta el soporte.
- Para explorar un sector, consulta la selección de [YouTube’s Best in Ads](https://business.google.com/en-all/ad-solutions/youtube-ads/best-ads/). Conserva región y objetivo. La selección por visualizaciones o interacción no revela ROAS.
- Si ves el anuncio, registra el primer momento en que aparecen producto, prueba y acción propuesta. Si solo tienes texto registra únicamente la evidencia textual. Para moda, plantea una prueba que adelante la demostración sin modificar las demás escenas.
- Devuelve anunciante, enlace, mercado, filtro, fecha, evidencia y propuesta propia. Si el encargo también abarca contenido orgánico, reserva un apartado aparte para TubeLab. No mezcles ratios de visualizaciones por canal y métricas de publicidad.

## Registro en el proyecto

Guarda la consulta con el esquema de examples/meta-peru.json: `platform` «YouTube», país, fecha, término, `filters` con región, formato y periodo y una ficha por anuncio con `id`, `page_name` y `ad_snapshot_url` del dominio oficial. Usa `signal` solo para lo que conste en la ficha, por ejemplo «Formato video · última aparición 12/12/2026». Después aplica ad-visual-review a cada ficha. Si no pudiste consultar el canal, guarda el corte con `"ads": []`, `"coverage": "pendiente"` o `"sin cobertura"` y el motivo en `coverage_note`. El informe lo mostrará como canal pendiente en lugar de omitirlo. Para repetir la búsqueda en el tiempo usa ad-watchlist con una carpeta por serie.
