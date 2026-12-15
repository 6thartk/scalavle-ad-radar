---
name: ad-watchlist
description: Sigue en el tiempo una búsqueda de anuncios con cortes semanales, interdiarios o diarios, e identifica qué anuncios se mantienen, cuáles son nuevos y cuáles no reaparecen.
license: MIT
---

# Seguimiento

La señal pública más útil de una biblioteca es el tiempo. Un anuncio observado activo durante semanas merece revisión antes que uno recién creado. Esa señal solo existe si se repite la misma búsqueda con los mismos filtros.

## Definir una serie

Una serie es una búsqueda fija: plataforma, país, término o página, estado, límite y orden. Guarda cada corte en `seguimiento/<canal>-<país>-<consulta>/AAAA-MM-DD.json` con los campos de examples/meta-peru.json y el campo `filters` con límite y orden. Para seguimiento usa un límite de 25 fichas. Una muestra de 6 hace que una ausencia signifique poco. Si cambias término, límite u orden, abre una serie nueva en otra carpeta. Separa cada cliente y guarda solo fichas públicas.

## Frecuencia

| Frecuencia | Cuándo conviene | Programación sugerida, hora de Lima |
|---|---|---|
| Semanal | Vigilancia general de una categoría. Opción por defecto. | Lunes 7:40. `CRON_TZ=America/Lima 40 7 * * 1` |
| Interdiaria | Campañas cortas como Navidad, Cyber o Día de la Madre, y lanzamientos de un competidor. | Cada dos días 7:40. `CRON_TZ=America/Lima 40 7 */2 * *` |
| Diaria | Solo durante una semana de oferta puntual. | Todos los días 7:40. `CRON_TZ=America/Lima 40 7 * * *` |

La expresión interdiaria reinicia la cuenta el día 1, por lo que tras un mes de 31 días hay dos cortes seguidos. No afecta el análisis. Limita el seguimiento interdiario o diario a tres series por cliente y fija una fecha de fin. No inicies tareas recurrentes salvo solicitud explícita. Al programar, confirma series, frecuencia, fecha de fin y dónde se entrega el resumen.

## Cada ejecución

1. Lee la carpeta de la serie y repite la búsqueda con los mismos filtros. Si el acceso falla, guarda el corte con `"coverage": "pendiente"`, `"ads": []` y el motivo en `coverage_note`. Un corte sin datos no cuenta como ausencia.
2. Guarda el corte del día y ejecuta `python3 scripts/scout.py seguimiento seguimiento/<serie> --frecuencia interdiario --min-dias 14`. Cambia la frecuencia según la serie.
3. Lee el resultado.
   - `sostenidos`. Presentes en el último corte y observados por primera vez hace `min-dias` o más. Son los primeros que debes revisar con ad-visual-review.
   - `nuevos_en_ultimo_corte`. Primera observación en la muestra. No equivale a anuncio recién lanzado. Mira su fecha de inicio.
   - `no_reaparecio`. No significa baja. Pudo salir de la muestra por el orden o el límite.
   - `saltos`. Intervalos mayores que la frecuencia. Menciónalos, porque debilitan cualquier lectura de continuidad.
   - `proximo_corte`. Fecha esperada de la siguiente ejecución.
4. Entrega un resumen corto: cuántos cortes hay, qué anuncios se sostienen con su enlace, qué apareció nuevo y una acción por hipótesis. En el primer corte documenta la base y no declares novedades.

Para contrastar solo dos fechas usa `python3 scripts/scout.py comparar anterior.json actual.json`.

## Límites

No estimes gasto, fecha de baja ni ventas. `dias_entre_observaciones` mide el intervalo entre la primera y la última observación, no los días de pauta. La recurrencia entre anunciantes requiere marcas independientes. Dos páginas de un mismo grupo no equivalen necesariamente a dos marcas.

## Pedido para una tarea programada

> Usa las instrucciones de skills/ad-watchlist del repositorio. Serie: Meta, Perú, «polos oversize», anuncios activos, límite 25, orden del conector. Repite la búsqueda, guarda el corte de hoy en su carpeta de seguimiento, ejecuta el comando de seguimiento con frecuencia interdiaria y revisa con ad-visual-review hasta tres anuncios sostenidos que sigan con nivel metadatos. Entrega cuántos cortes hay, los anuncios sostenidos con enlace, los nuevos y una acción por hipótesis. No cambies campañas ni publiques nada. Termina el 15 de enero.
