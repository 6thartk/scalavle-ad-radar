---
name: ad-visual-review
description: Abre la ficha pública de cada anuncio y registra lo que realmente se ve en el video o la imagen, con su nivel de evidencia. Úsala después de cualquier búsqueda en Meta, TikTok, Pinterest o YouTube y antes de redactar un brief.
license: MIT
---

# Ver el anuncio, no solo el título

Un título dice qué oferta hay. No dice cómo abre el video, qué prenda aparece ni cómo se demuestra. Revisa la pieza antes de proponer una prueba y antes de contar versiones creativas.

1. Elige qué fichas revisar. Empieza por las marcadas para probar, sigue con las que no tienen título y termina con los IDs que comparten título dentro de una misma página. Revisa como máximo doce fichas por sesión y abre cada una por su enlace público con el navegador del agente. No descargues ni guardes el video o la imagen de terceros. No inicies sesión en cuentas ajenas.
2. Asigna un nivel de evidencia a cada ficha.
   - `video` si reprodujiste la pieza completa o al menos sus primeros seis segundos.
   - `imagen` si es una pieza estática o un carrusel y viste todas sus tarjetas.
   - `primer cuadro` si solo viste la miniatura o el fotograma inicial de un video.
   - `metadatos` si la ficha no cargó, pide sesión o solo muestra texto.
3. Registra únicamente lo observado.
   - `formato`. Video vertical, carrusel, imagen fija, duración aproximada y si hay voz, música o subtítulos.
   - `apertura`. Qué ocurre de 0 a 3 s. Solo con nivel `video`.
   - `demostracion`. Cómo se muestra el producto: puesto, en mano, comparación, cambio de look. Solo con nivel `video`.
   - `texto`. Texto sobreimpreso tal como aparece, sin corregirlo.
   - `cta`. Botón o pedido final y destino visible, por ejemplo WhatsApp o web.
   - `fecha`. Día de la revisión.
4. Confirma el producto. Si la pieza muestra otra categoría, cambia el estado a descartar y explica el motivo. Si varios IDs con el mismo título muestran piezas distintas, descríbelas como versiones separadas. Si son la misma pieza, cuenta una sola idea.
5. Guarda la revisión en el archivo de notas, dentro de `visual`, con la clave del anuncio.

```json
{"Meta:PE:1184044634376546": {"estado": "probar", "angulo": "Precio por conjunto", "motivo": "…", "prueba": "…",
  "visual": {"nivel": "video", "formato": "Video vertical de 15 s con música", "apertura": "…", "demostracion": "…", "texto": "…", "cta": "Enviar mensaje por WhatsApp", "fecha": "2026-12-16"}}}
```

El programa rechaza una apertura o una demostración sin nivel `video`, y cualquier descripción con nivel `metadatos`. El informe muestra la etiqueta de evidencia en cada ficha y el bloque «Lo que se ve».

## Cuando la ficha no deja ver la pieza

Deja el nivel en `metadatos`, anota el motivo y entrega el enlace para revisión manual. No completes la descripción con lo que sugiere el título. En TikTok Top Ads el video suele reproducirse en la ficha. En Google Ads Transparency Center confirma que el formato sea video antes de describirlo. En Pinterest describe encuadre, contraste y jerarquía del pin.

## Piezas propias

El analizador de video de la agencia, si el agente lo tiene disponible, admite enlaces de Drive, Dropbox o un archivo de video directo. No admite fichas de bibliotecas de anuncios. Úsalo para evaluar la variante propia antes de pautarla, no para la pieza del competidor. Pasa el producto, la oferta confirmada y el objetivo, y adjunta su veredicto al brief.
