---
name: ad-results
description: Valida hipótesis creativas usando exclusivamente datos propios autorizados de ventas o pedidos pagados, con metas por cuenta.
license: MIT
---

# Validación por marca

Lee solo los informes o cuentas que te hayan pedido analizar. Identifica el anuncio propio mediante su ID, separado del ID de la referencia. Conserva cliente, moneda, país, objetivo, periodo, atribución, devoluciones y criterio de pedido válido. Al comparar exige la misma definición de compra. No sumes conversiones solapadas de distintas plataformas.

- Solicita metas y mínimos si la decisión depende de ellos. Calcula gasto dividido por pedidos pagados y valor atribuido dividido por gasto. Mantén indefinida una razón si su denominador es cero.
- Si hay una sola observación o la ventana no maduró, informa que la prueba sigue abierta. Evalúa la señal sobre periodos maduros, con presupuesto y volumen definidos por la marca. Una pieza que supera los límites cumple los objetivos del periodo. Para sugerir escalar, pide evidencia repetida y verifica margen, devoluciones y capacidad. Especifica si el ensayo tuvo asignación aleatoria o si la comparación es descriptiva.
- Ejemplo de cálculo local, exclusivamente ilustrativo, con gasto 200, 12 compras y valor 1000 en una misma moneda. Usa `python3 scripts/scout.py evaluar --gasto 200 --compras 12 --valor 1000 --cpa-max 20 --roas-min 3 --min-compras 10 --min-gasto 150 --cerrado`. Estos parámetros son ficticios. El comando evalúa una pieza y no accede a cuentas.
- En WhatsApp pide ventas cerradas atribuibles. Los chats sin compra son otro indicador. Nunca etiquetes un anuncio público como rentable a partir del resultado de una adaptación.
