---
name: ad-watchlist
description: Compara dos muestras acotadas de anuncios con los mismos filtros e identifica novedades y reapariciones.
license: MIT
---

# Seguimiento

Para cada corte guarda fecha de observación, consulta, país, plataforma, fuente, filtros, límite, orden y lista de IDs en texto. Guarda enlaces públicos sin credenciales. Separa cada cliente. No inicies tareas recurrentes salvo solicitud explícita.

- Primer corte. Documenta la base, incluyendo su cobertura. No declares novedades.
- Cortes siguientes. Compara solo filtros y orden equivalentes. Usa IDs para identificar reapariciones. Cuenta una oferta por página y texto, conservando los anuncios originales. Para comparar archivos de este proyecto usa `python3 scripts/scout.py comparar anterior.json actual.json` con una consulta por archivo.
- Anota como «primera observación» cada ID nuevo en la muestra, «observado en ambos cortes» cada coincidencia y «no reapareció» los restantes. No estimes gasto, fecha de baja ni continuidad. Distingue la fecha de consulta de la de alta. Si el acceso falló, conserva el corte anterior.
- Entrega cambios con enlaces y una acción concreta por cada hipótesis priorizada. La recurrencia entre anunciantes requiere marcas independientes. Dos páginas de un mismo grupo no equivalen necesariamente a dos marcas.
