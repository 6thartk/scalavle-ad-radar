---
name: pinterest-ad-scout
description: Investiga publicidad de moda en el repositorio de Pinterest y extrae hipótesis visuales con límites geográficos explícitos.
license: MIT
---

# Pinterest

1. Abre el [repositorio publicitario](https://ads.pinterest.com/ads-repository/) por la interfaz disponible o utiliza fichas compartidas. Revisa qué mercados permite filtrar. Su cobertura europea sirve para estudiar mercados como España. Si se solicita exclusivamente Perú y no aparece, declara «sin cobertura confirmada» y omite el canal del ranking local.
2. Busca anunciante o dominio cuando sea posible y confirma en cada ficha la identidad del pagador, mercado, fechas y enlace permanente. Si no aparece la pieza, no le atribuyas una composición.
3. Separa anuncios verificados de pines sin constancia de pauta. Evalúa producto, encuadre, contraste, jerarquía, texto, contexto de uso y destino. Para un pantalón observa si se reconoce la caída, el largo y la cintura en móvil. Registra únicamente lo visto.
4. Entrega hasta tres fichas con mercado de origen, una hipótesis visual para la marca local y una prueba de una variable. Ejemplo de prueba propia con la misma prenda, precio y fondo, comparar plano entero frente a plano detalle. Los guardados no prueban compras. Si falla el acceso, entrega filtros y enlace del repositorio sin inventar resultados.

## Registro en el proyecto

Guarda la consulta con el esquema de examples/meta-peru.json: `platform` «Pinterest», país, fecha, término, `filters` con mercado, categoría y fechas y una ficha por anuncio con `id`, `page_name` y `ad_snapshot_url` del dominio oficial. Si el mercado consultado no es el del encargo, usa el código del mercado real en `country` y decláralo como referencia externa. Después aplica ad-visual-review a cada ficha. Si no pudiste consultar el canal, guarda el corte con `"ads": []`, `"coverage": "pendiente"` o `"sin cobertura"` y el motivo en `coverage_note`. El informe lo mostrará como canal pendiente en lugar de omitirlo. Para repetir la búsqueda en el tiempo usa ad-watchlist con una carpeta por serie.
