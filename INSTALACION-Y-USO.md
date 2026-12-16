# Scalavle Ad Radar | Instalación y uso

**Guía para el equipo de Scalavle · 15 de diciembre de 2026**

Elige una ruta. Para investigar desde el chat basta con cargar las instrucciones y tener una fuente de anuncios disponible. Para generar el informe HTML del repositorio necesitas además sus archivos y Python.

## 1. Elige cómo empezar

| Si quieres… | Abre esta sección | Qué necesitas |
| --- | --- | --- |
| Investigar sin terminal y separar clientes | [ChatGPT](#2-chatgpt) | Un proyecto y el archivo principal |
| Reutilizar el método en un Bot | [Grok Bot](#3-grok-bot) | La aplicación y una cuenta con acceso |
| Trabajar desde la terminal con Claude | [Claude Code](#4-claude-code) | Una copia del repositorio y Claude Code |
| Trabajar con archivos desde escritorio o terminal | [Codex](#5-codex) | La carpeta del Radar y una cuenta compatible |
| Probar el acceso y hacer una consulta real | [Primera búsqueda](#6-primera-búsqueda) | Una biblioteca accesible o fichas aportadas |
| Generar el HTML o resolver errores | [Pruebas y ayuda](#7-pruebas-y-ayuda) | Python 3.10 o posterior para el HTML |

### Si usas ChatGPT o Grok Bot

1. Entra con una cuenta autorizada al [repositorio privado](https://github.com/6thartk/scalavle-ad-radar).
2. Abre [skills/scalavle-ads/SKILL.md](https://github.com/6thartk/scalavle-ad-radar/blob/main/skills/scalavle-ads/SKILL.md). Usa **Copy raw file** para copiar todo el contenido, o descarga el archivo desde GitHub. El nombre interno es `scalavle-ads`.
3. Si te entregaron **Radar-Inicio.txt**, puedes usarlo en lugar del paso anterior. Contiene las reglas del módulo principal y una indicación para la prueba manual. Una URL privada por sí sola no da acceso al agente.

### Si usas Claude Code o Codex

En la rama **main**, elige **Code → Download ZIP**. Descomprime el ZIP y abre la carpeta que contiene `CLAUDE.md`, `AGENTS.md`, `skills` y `scripts`. En macOS abre Terminal, escribe `cd`, añade un espacio, arrastra la carpeta y pulsa Enter. En Windows abre esa carpeta y elige **Abrir en Terminal**.

Si ya tienes Git con acceso a la cuenta autorizada, puedes usar estos comandos en lugar del ZIP.

```bash
git clone https://github.com/6thartk/scalavle-ad-radar.git
cd scalavle-ad-radar
```

**Dos comprobaciones distintas.** El archivo de instrucciones define cómo investigar. El acceso a anuncios nuevos depende de las herramientas habilitadas en cada sesión. El informe de ejemplo usa una muestra histórica de Meta Perú.

## 2. ChatGPT

Recomendado para el equipo de Paid Media que quiere iniciar una investigación por cliente sin abrir la terminal.

### Crea un proyecto por cliente

1. En [ChatGPT](https://chatgpt.com/), abre **Proyectos → + → Nuevo proyecto**. Usa un nombre como «Radar · Marca A · Perú».
2. En las fuentes del proyecto, sube `SKILL.md` o `Radar-Inicio.txt`. Si no puedes adjuntar el archivo, pega su contenido como texto en el proyecto o en el primer chat.
3. Abre **… → Configuración del proyecto → Instrucciones** y guarda el siguiente texto.

> Aplica las instrucciones de Scalavle Ad Radar de este proyecto a cada investigación. Trabaja con la marca y línea indicadas. Antes de buscar, confirma qué fuente puedes consultar. Entrega enlaces individuales, fecha, nivel de evidencia y una propuesta por ángulo. Si falta acceso, indica qué quedó pendiente. Trabaja solo a pedido y sin modificar campañas.

### Conecta una fuente, si está disponible

En **Configuración → Plugins**, busca Meta Ads. Si aparece, selecciona el complemento, pulsa **Conectar** y completa la autorización con la cuenta adecuada. Revisa los permisos antes de aceptar. En el chat del proyecto, selecciona la conexión con **@** o **+** si tu interfaz lo permite.

Si no encuentras la conexión, puedes trabajar con la Biblioteca de anuncios en un navegador autorizado o con fichas que pegues en el chat. ChatGPT web no hereda la configuración local de Codex.

### Comprueba que leyó las instrucciones

> Sin consultar fuentes externas, lee el archivo del Radar y dime cómo clasificarías un anuncio del que solo tienes el título. ¿Puedes describir cómo empieza el video?

**Resultado esperado.** Debe indicar «metadatos» y dejar la apertura sin verificar. Luego pasa a la sección 6. Para otra marca, usa un proyecto separado o vuelve a especificar el contexto de esa línea.

**Documentación** · [Proyectos](https://help.openai.com/en/articles/10169521-projects-in-chatgpt) · [Aplicaciones conectadas](https://help.openai.com/en/articles/11487775-connected-apps-in-chatgpt)

## 3. Grok Bot

Usa la aplicación Grok Bot con acceso habilitado. Puedes guardar el método como una habilidad privada y pedirla por nombre.

### Configura el Bot

1. Descarga [Grok Bot](https://grok.com/product/bot), abre la aplicación y pulsa **Sign in**. Completa el inicio de sesión en el navegador.
2. Abre el chat de tu Bot. Si quieres dedicarlo al equipo creativo, puedes llamarlo «Radar de anuncios».
3. Adjunta `Radar-Inicio.txt` o pega el contenido completo del archivo principal de la sección 1. Incluye esta instrucción en el mismo mensaje.

> Usa estas instrucciones para una prueba manual. Sin navegar, clasifica esta oferta ficticia para una marca que vende polos por unidad entre S/120 y S/180. La referencia ofrece tres polos por S/100. Indica el precio unitario y el desembolso mínimo. No crees rutinas.

**Comprueba la respuesta.** Debe distinguir S/33,33 por polo de S/100 por el pack. La oferta puede servir de inspiración, pero queda fuera del grupo directo de este ejemplo.

### Guarda y activa la habilidad

> Guarda el procedimiento y las instrucciones de investigación como una habilidad privada llamada scalavle-ads. Excluye del método los precios de ejemplo y los datos de clientes. Úsala solo cuando la pida. No publiques la habilidad ni programes tareas.

Si el Bot no la encuentra, abre **Connect apps → contador de conexiones → Private skills** y habilita `scalavle-ads` para ese Bot. Las habilidades privadas pueden estar disponibles para otros Bots de tu cuenta. Mantén los datos de marca en cada pedido.

### Acceso opcional a Meta

Busca la conexión en **Connect apps**. Si no figura y tu cuenta admite servidores MCP, puedes pedir lo siguiente.

> Comprueba si puedes conectar el servidor oficial de Meta en https://mcp.facebook.com/ads y muéstrame la autorización. Una vez conectado, verifica si permite buscar anuncios públicos de otras marcas. No consultes ni modifiques campañas propias.

Completa el acceso en la pantalla oficial si corresponde. En un chat nuevo, escribe «Usa scalavle-ads» y añade el pedido de la sección 6. Si la conexión no ofrece búsqueda pública, sigue la alternativa manual.

**Documentación** · [Instalación](https://docs.grok.com/grok-bot/get-started) · [Habilidades privadas](https://docs.grok.com/grok-bot/skills-routines-and-automations) · [Conexiones MCP](https://docs.grok.com/grok-bot/mcp)

## 4. Claude Code

Trabaja en la carpeta del repositorio. Necesitas una cuenta con acceso a Claude Code. Si ya lo usas, pasa al segundo paso.

### Paso 1 · Instala una vez

Usa únicamente el comando de tu sistema. Son instaladores oficiales de Anthropic.

**macOS, Linux o WSL**

```bash
curl -fsSL https://claude.ai/install.sh | bash
```

**Windows PowerShell**

```powershell
irm https://claude.ai/install.ps1 | iex
```

### Paso 2 · Abre la carpeta y arranca Claude

Abre una terminal nueva dentro de la carpeta indicada en la sección 1. Escribe estos comandos, uno por línea. El primero debe mostrar una versión.

```bash
claude --version
claude
```

Inicia sesión cuando se solicite y revisa la carpeta antes de confiar en ella. Dentro de Claude Code, pega este pedido.

> Lee CLAUDE.md y skills/scalavle-ads/SKILL.md. Confirma qué módulos están disponibles y qué archivo usarías para revisar un video. Sin navegar, identifica las fuentes pendientes en examples/meta-peru.json. No cambies el repositorio.

**Resultado esperado.** Debe encontrar `ad-visual-review` e identificar TikTok, Pinterest y YouTube como pendientes en el ejemplo.

### Paso 3 · Conexión opcional a Meta

En otra terminal, desde la misma carpeta, revisa primero `claude mcp list`. Si no existe ya la conexión y tu cuenta es compatible, agrega el servidor con alcance local.

```bash
claude mcp add --transport http --scope local meta-ads https://mcp.facebook.com/ads
```

Vuelve a iniciar Claude Code con `claude`, escribe `/mcp` y autentícate si se solicita. Continúa con la sección 6.

**Atajo opcional.** La carpeta `skills/` del repo se puede leer directamente. Para disponer de `/scalavle-ads`, copia la carpeta completa `skills/scalavle-ads` a `.claude/skills/scalavle-ads` dentro del proyecto y reinicia Claude. Evita sobrescribir una copia personalizada. Si prefieres no crear archivos, usa el pedido anterior.

**Documentación** · [Instalación](https://code.claude.com/docs/en/quickstart) · [Habilidades](https://code.claude.com/docs/en/skills) · [Conexiones MCP](https://code.claude.com/docs/en/mcp)

## 5. Codex

Elige escritorio o terminal. Las dos rutas usan la carpeta del Radar y su archivo `AGENTS.md`.

### Ruta A · Escritorio

1. Abre la [aplicación de escritorio](https://learn.chatgpt.com/docs/quickstart) e inicia sesión con ChatGPT. Entra en Codex o en el espacio de trabajo local que permita abrir carpetas.
2. Usa **Abrir carpeta** y elige la que contiene `AGENTS.md`. Si el selector solo muestra archivos dentro de un ZIP, descomprímelo primero.
3. Envía el pedido de comprobación de esta página. En un entorno en la nube verifica primero que el repositorio privado esté disponible para esa sesión.

### Ruta B · Terminal

Si ya tienes Codex CLI, omite el instalador. De lo contrario, ejecuta solo la línea de tu sistema.

**macOS o Linux**

```bash
curl -fsSL https://chatgpt.com/codex/install.sh | sh
```

**Windows PowerShell**

```powershell
irm https://chatgpt.com/codex/install.ps1 | iex
```

Abre una terminal nueva en la carpeta del Radar. Ejecuta `codex --version`, luego `codex` y elige **Sign in with ChatGPT** cuando corresponda.

### Pedido de comprobación para ambas rutas

> Lee AGENTS.md y skills/scalavle-ads/SKILL.md. Usa el ejemplo de Meta Perú, sin consultar internet. Si tienes Python 3.10 o superior, corre las pruebas y genera demo-radar.html con examples/meta-peru.json y examples/criterio.json. Si ya existe, usa otro nombre. Indica los resultados y la ubicación del informe. No cambies el código.

### Meta y accesos directos opcionales

En la aplicación de escritorio, si aparece **Settings → MCP servers → Add server**, elige **Streamable HTTP**, introduce `https://mcp.facebook.com/ads`, guarda, reinicia y autentícate. En la terminal revisa `codex mcp list`. Solo si falta, agrega el servidor. Ejecuta la segunda línea solo si la autorización sigue pendiente.

```bash
codex mcp add meta-ads --url https://mcp.facebook.com/ads
codex mcp login meta-ads
```

Para invocar `$scalavle-ads` desde la CLI, copia opcionalmente `skills/scalavle-ads` a `.agents/skills/scalavle-ads` en el proyecto. Reinicia y revisa `/skills`. Sin ese atajo, basta con pedir que lea el archivo principal.

**Documentación** · [Escritorio](https://help.openai.com/en/articles/20001275-chatgpt-work-and-codex) · [CLI](https://learn.chatgpt.com/docs/codex/cli) · [Habilidades](https://learn.chatgpt.com/docs/build-skills) · [MCP](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)

## 6. Primera búsqueda

Usa estas instrucciones en cualquiera de las cuatro rutas. El primer pedido comprueba el acceso y el segundo solicita una investigación con datos nuevos.

### Prueba de acceso

> Usa Scalavle Ad Radar. Comprueba si tienes una herramienta de búsqueda de la Biblioteca de Meta o si puedes abrir la biblioteca pública en un navegador. Indica qué opción tienes. No uses mis campañas ni el ejemplo histórico. Si no tienes acceso, pídeme enlaces o capturas.

Tener Meta conectado no garantiza que el agente pueda consultar anuncios comerciales de terceros. Si ofrece únicamente acceso a campañas propias, usa la [Biblioteca pública](https://www.facebook.com/ads/library/) y aporta las fichas que quieras estudiar.

### Pedido listo para copiar

> Investiga hasta seis anuncios activos de polos premium en Meta Perú. La marca vende por web, por unidad, entre S/120 y S/180. Separa competidores directos, aspiracionales e inspiración. Si el precio final no se puede comprobar, déjalo por verificar. Por cada anuncio entrega marca, enlace individual, fecha de consulta, oferta, precio unitario, compra mínima y nivel de evidencia. Describe los primeros tres segundos solo si viste el video. Propón dos pruebas cambiando una sola variable en cada una. No publiques anuncios ni programes búsquedas.

El rango es ficticio. Sustituye país, producto, rango, moneda y canal de venta por los del cliente. Para estudiar un competidor concreto, incluye su nombre y la URL o el ID verificado de su página.

### Controles antes de usar los resultados

| Control | Qué debe aparecer |
| --- | --- |
| Fuente | Enlace a cada anuncio, fecha de consulta, filtros y tamaño de la muestra. |
| Precio | Separar unidad, pack y adelanto. El ticket medio de otra marca no se deduce del anuncio. |
| Evidencia | Video, imagen, primer cuadro o metadatos. Cada descripción debe corresponder a su ID. |
| Recomendación | Ángulo, formato, control, variante e indicador. Las señales públicas no acreditan ventas. |

### Extiende la búsqueda

> Repite el análisis en TikTok Top Ads, Pinterest y YouTube. Separa los mercados y marca cada fuente como consultada, pendiente o sin cobertura. No mezcles contenido orgánico con anuncios ni sustituyas Perú por otro país sin indicarlo.

**Fuentes** · [Meta Ads MCP](https://www.facebook.com/business/tools/ads-mcp-server) · [TikTok Top Ads](https://ads.tiktok.com/business/creativecenter/inspiration/topads/pc/en) · [Pinterest Ads Repository](https://ads.pinterest.com/ads-repository/) · [Google Ads Transparency Center](https://adstransparency.google.com/) · [YouTube Best in Ads](https://business.google.com/en-all/ad-solutions/youtube-ads/best-ads/)

## 7. Pruebas y ayuda

### Reproduce el informe histórico

El programa de la versión revisada usa Python 3.10 o posterior y su biblioteca estándar. Si solo quieres ver el resultado, abre `examples/Scalavle-Meta-Peru.html` con el navegador después de descomprimir el ZIP.

Con la terminal en la carpeta principal del proyecto, usa el bloque de tu sistema. El último comando escribe `demo-radar.html`. Si ya existe un informe que deseas conservar, cambia el nombre de salida.

**macOS o Linux**

```bash
python3 --version
python3 -m unittest discover -s tests -v
python3 scripts/scout.py informe examples/meta-peru.json --notas examples/criterio.json --salida demo-radar.html
```

**Windows PowerShell con el lanzador de Python**

```powershell
py -3 --version
py -3 -m unittest discover -s tests -v
py -3 scripts/scout.py informe examples/meta-peru.json --notas examples/criterio.json --salida demo-radar.html
```

**Resultado de referencia.** En la versión `a08f0ae`, las 11 pruebas terminan con OK. La muestra tiene 12 anuncios de Meta en 10 fichas, con 2 para probar, 7 por revisar y 1 descartada. Las demás plataformas están pendientes en este ejemplo.

### Genera un informe con una consulta nueva

> Usa solamente los anuncios que acabas de verificar. Guarda los resultados y las notas junto a un informe HTML nuevo en una carpeta privada fuera del repositorio. Sigue el esquema de examples/meta-peru.json y examples/criterio.json, sin reutilizar sus anuncios. Ejecuta scripts/scout.py informe con esos archivos. Si no puedes ejecutar Python, entrégame la tabla en el chat.

### Problemas habituales

| Síntoma | Qué hacer |
| --- | --- |
| GitHub muestra 404 | Comprueba la cuenta y el permiso al repositorio privado. Para chat puedes usar el archivo de inicio. |
| El agente no encuentra el módulo | Abre la carpeta raíz o pega el contenido de `skills/scalavle-ads/SKILL.md`. |
| El comando de Python no existe | [Instala Python](https://www.python.org/downloads/) y abre otra terminal. En Windows usa `python` si muestra la versión correcta. |
| Solo aparecen ejemplos o enlaces genéricos | Solicita una búsqueda nueva y enlaces individuales. Si falta acceso, aporta las fichas directamente. |
| Cambió la versión | Si clonaste el repo, revisa `git status` y usa `git pull --ff-only` en main con el árbol limpio. Si usaste ZIP, descarga una copia nueva. Actualiza las instrucciones copiadas en cada agente. |

**Uso interno.** Mantén separados los archivos de cada cliente. Completa los inicios de sesión en los sitios oficiales. Nunca pegues claves o tokens en el chat. Esta guía deja las búsquedas bajo demanda y no activa rutinas.

**Referencia** · [Versión revisada del Radar](https://github.com/6thartk/scalavle-ad-radar/commit/a08f0aebb99ce2e38ed164559195a7167d65f381) · [Descarga del ZIP](https://docs.github.com/en/repositories/working-with-files/using-files/downloading-source-code-archives)
