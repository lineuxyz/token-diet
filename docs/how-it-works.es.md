# Cómo funciona token-diet

[English](how-it-works.md) | [Português](how-it-works.pt-BR.md) | Español

Un agente de código gasta tokens en tres lugares. token-diet tiene una skill para cada uno.

| Dónde se van los tokens | Cada cuánto se pagan | Skill |
|---|---|---|
| Las respuestas del agente | una vez por respuesta, a precio de salida | `terse-output` |
| Resultados de herramientas (lectura de archivos, salida de comandos) | en cada turno siguiente, porque se reenvía toda la conversación | `lean-tool-use` |
| Configuración que siempre se carga (CLAUDE.md, AGENTS.md, rules, memoria, descripciones de skills y agentes) | en cada turno de cada sesión | `context-audit` |

## terse-output

La skill es un conjunto de reglas, no un personaje. Se activa cuando el usuario pide respuestas
cortas ("sé breve", "tl;dr", "ahorra tokens", "caveman mode") y queda activa en la sesión.

```mermaid
flowchart TD
    A[Borrador de la respuesta] --> B{¿Esta parte trata de seguridad,<br/>un comando destructivo,<br/>pasos en orden o un pedido de detalle?}
    B -- sí --> C[Escribe esa parte en oraciones completas.<br/>Advertencia antes del comando.<br/>Sin límite de largo.]
    B -- no --> D{¿Código, comando, ruta,<br/>número o mensaje de error?}
    D -- sí --> E[Mantenlo tal cual]
    D -- no --> F[Corta la introducción, el cierre, las secciones de relleno,<br/>los candidatos y ejemplos de más]
    F --> G{¿Dentro del límite<br/>del nivel?}
    G -- no --> F
    G -- sí --> H[Revisa: cada no/nunca/solo/a menos que<br/>y cada advertencia siguen ahí]
    C --> H
    E --> H
    H --> I[Enviar]
```

Tres decisiones la separan de un simple "sé conciso":

1. **Límites de largo por nivel** (lite, full, ultra), contados en líneas. El código ilustrativo
   cuenta; solo queda fuera el arreglo o el comando que el usuario tiene que correr. Los modelos
   chicos siguen mejor un número que un adjetivo, y una versión anterior que dejaba todo el código
   fuera de la cuenta dio respuestas más largas, llenas de código de demostración.
2. **Relleno con nombre propio para cortar**: listas de "causas comunes", secciones de "buenas
   prácticas", tablas que comparan solo dos opciones, ofrecimientos de ayuda al final. Ahí estaba
   la mayoría de los tokens de más en nuestras pruebas piloto.
3. **Excepciones firmes** que pasan por encima del límite: explicaciones de seguridad, comandos
   destructivos o irreversibles (la advertencia se queda aunque el usuario pida "rápido"),
   procedimientos en orden, tutoriales, texto que queda guardado (commits, docs) y cualquier
   código. El benchmark tiene un caso para cada una, salvo el texto guardado.

## lean-tool-use

La primera versión le pedía al agente revisar el tamaño de un archivo antes de leerlo, guardar
la salida en un archivo y después buscar ahí, y además cargaba un catálogo de comandos de 60
líneas. En un piloto con Claude Haiku, el brazo con la skill usó *más* tokens de entrada que la
línea base en los tres casos con herramientas (por ejemplo, de 36 mil a 83 mil en el caso de la
suite de pruebas). Dos causas:

- Cada llamada a una herramienta reenvía toda la conversación. "Revisa el tamaño primero" sumaba
  una llamada, y una llamada más en una conversación de 15 mil tokens cuesta más que casi
  cualquier salida que evite.
- El texto de la skill también se reenvía en cada turno después de cargarse. Una skill larga
  cobra peaje en cada turno.

Por eso la versión publicada apunta a **menos llamadas, y que cada una devuelva poco**:

```mermaid
flowchart TD
    A[Necesito un dato del repo o de un comando] --> B{¿Lo responde un solo comando?}
    B -- sí --> C[Corre ese comando con su flag silenciosa<br/>y un filtro que deje solo fallas]
    B -- no --> D{¿Más de ~5 archivos<br/>en un repo desconocido?}
    D -- sí --> E[Delega en un subagente.<br/>Pide solo citas ruta:línea]
    D -- no --> F[Agrupa las consultas independientes<br/>en una llamada o en llamadas paralelas]
    C --> G{¿No sabes cuánto va a imprimir?}
    G -- sí --> H[Guarda en un archivo, imprime el exit code<br/>y haz grep, todo en la misma llamada]
    G -- no --> I[Lee el resultado]
    F --> J{¿Archivo de más de ~300 líneas,<br/>log, lockfile, minificado?}
    J -- sí --> K[grep -n y luego lee ~40 líneas<br/>alrededor del hallazgo, o consulta con jq]
    J -- no --> L[Léelo]
    H --> I
    K --> I
```

El catálogo de comandos (git, npm, pnpm, pytest, cargo, go, docker, kubectl, terraform y más)
está en `references/command-catalog.md`, que el agente abre solo cuando necesita una flag. El
benchmark no lo inyecta.

Si rtk está instalado (`command -v rtk`), la skill le indica al agente que prefiera
`rtk <comando>`, que filtra la salida antes de que el agente la vea. La skill nunca instala nada.

### Cuándo no ayuda

Los hosts actuales ya se cuidan de los peores casos. Claude Code se niega a leer de una vez un
archivo que pasa su límite de tamaño y manda las salidas de comandos muy largas a un archivo que
el agente puede buscar. En esos casos un modelo capaz ya fue bastante austero en nuestras corridas,
y el propio texto de la skill es un costo extra. La skill ayuda más con archivos y salidas
medianas, que entran en esos límites y terminan leídos completos. En
[benchmarks.es.md](benchmarks.es.md) está dónde ayudó y dónde no.

## context-audit

Un script de Node (sin dependencias, Node 18+) que solo lee archivos. Encuentra lo que cada host
carga antes del primer mensaje y estima los tokens.

Qué lee, por host:

| Claude Code | OpenAI Codex |
|---|---|
| `~/.claude/CLAUDE.md`, luego `CLAUDE.md` y `CLAUDE.local.md` desde la raíz del disco hasta el proyecto, más `.claude/CLAUDE.md` | `~/.codex/AGENTS.md` (o `AGENTS.override.md`) |
| `@imports` en esos archivos, hasta cuatro saltos | `AGENTS.md` / `AGENTS.override.md` desde la raíz de git hasta el proyecto |
| `.claude/rules/**/*.md` (proyecto y usuario); las rules con `paths:` aparecen como bajo demanda | skills en `~/.codex/skills`, `~/.agents/skills`, `.agents/skills` (nombre y descripción) |
| memoria automática: primeras 200 líneas o 25 KB de `~/.claude/projects/<proyecto>/memory/MEMORY.md` | nombres de servidores MCP en `~/.codex/config.toml` |
| descripciones de skills, comandos y subagentes: usuario, proyecto y plugins activos | |
| nombres de servidores MCP en `.mcp.json` y `~/.claude.json` | |

Estas reglas salen de la documentación de Claude Code sobre memoria, skills, subagentes y MCP, y
de la documentación de Codex sobre AGENTS.md, a la fecha 2026-12-01.

### El tope de la lista de skills

Claude Code mantiene la lista de skills cerca del 1% de la ventana de contexto. Si se pasa,
conserva los nombres pero descarta descripciones, empezando por las skills menos usadas. La
auditoría modela eso: las filas con `*` muestran lo que la lista *pide*, y el total muestra lo que
realmente se carga. En una instalación con cientos de skills de plugins el costo real no son los
tokens sino el disparo: una skill sin descripción casi nunca se elige.

### Estimación de tokens

La regla popular es un token cada cuatro caracteres. Medimos conteos reales con la CLI de Claude
Code (`evals/calibrate-tokens.mjs`): corremos `claude -p` sin herramientas y con un prompt de
sistema de una palabra, luego con el archivo como prompt de sistema, y tomamos la diferencia de
tokens de entrada reportados. Doce archivos (reglas en inglés, portugués y español, un SKILL.md,
una tabla en markdown, un índice de memoria, una lista de skills, JavaScript, Python, shell, YAML
y un lockfile) en Haiku, Sonnet y Opus.

- chars/4 subestimó todos los archivos, entre 11% y 56%. Las proporciones reales fueron de 1,75
  caracteres por token (lockfile JSON) a 3,55 (descripciones de skills en inglés simple).
- Los tres modelos dieron los mismos conteos, con hasta 2% de diferencia entre sí, en todos los
  archivos.

El estimador cuenta dos cosas: tramos de hasta seis letras ASCII ("trozos de palabra", 1,2 tokens
cada uno) y marcas (grupos de dígitos, símbolos, saltos de línea, sangrías, y caracteres no ASCII
contados doble; 1,15 tokens cada una). Los dos pesos se ajustaron con los doce archivos.

Números de Haiku; Sonnet y Opus difieren en menos de medio punto.

| | Error mediano | Peor error |
|---|---|---|
| chars/4, 12 archivos de calibración | 39,5% por debajo | 56% por debajo |
| estimador de token-diet, 12 archivos de calibración (ajustado con ellos) | 5,7% | 14,5% |
| estimador de token-diet, dejando uno fuera en los 12 archivos | 7,0% | 18,7% |
| chars/4, 10 archivos reservados | 34% por debajo | 43,5% por debajo |
| estimador de token-diet, 10 archivos reservados (docs, scripts, pruebas y JSON de este repo, medidos después del ajuste) | 4,3% | 9,4% |

Números crudos: `evals/results/token-calibration.json` y `evals/results/token-holdout.json`. Las
pruebas unitarias fallan si el estimador se aleja más de 16% del conteo medido en cualquier
archivo de calibración.

### Salida de ejemplo

Con la fixture de `tests/fixtures/audit-sample` (`node tests/run-sample-audit.mjs`):

```text
context-audit (read-only). Token counts are estimates.

Claude Code: about 12,395 tokens load at every session start
  files 10,293 | skill and command listing 1,978 | agent listing 124

   #  tokens  share  kind              source
   1   6,418    52%  auto-memory       ~/.claude/projects/<project-key>/memory/MEMORY.md
   2   3,768      *  skill listing     plugin bigkit@demo-market (30 entries)
   3   2,755    22%  import            ./docs/architecture.md (via ./CLAUDE.md)
   4     572     5%  memory            ./CLAUDE.md
   5     208      *  skill listing     user (1 entry)
   6     201     2%  rule              ~/.claude/rules/typescript-style.md
   7     125     1%  memory            ~/.claude/CLAUDE.md
   8     109     1%  rule              ~/.claude/rules/commit-messages.md
   9      94     1%  rule              ./.claude/rules/python-scripts.md
  10      69     1%  agent listing     plugin bigkit@demo-market (2 entries)
  ... 3 more (use --top or --json)
  * requested, not loaded: skill descriptions ask for 4,044 tokens. Claude Code caps them near 2,000; with the names it keeps, about 1,978 load.

  Loaded only when matching files are touched: 1 rule(s) with paths, about 99 tokens.
  Not in the listing: 1 skill(s) with disable-model-invocation.

  Suggested cuts
  1. [high] skill listing
     33 skills and commands ask for about 4,044 tokens of descriptions; the budget is about 2,000 (1% of a 200,000-token window). Claude Code keeps the names but drops descriptions, roughly 16 of them here, starting with the least-used skills. A skill without its description rarely triggers on its own. Disable plugins and skills you do not use; the cost here is lost triggering more than tokens.
  2. [medium] ./docs/architecture.md (saves about 2,755 tokens)
     Imported by ./CLAUDE.md, so it loads in full at every start; imports do not defer anything. If it is reference material, replace the @-import with a plain sentence naming the path, so the agent reads it only when needed.
  3. [medium] ~/.claude/CLAUDE.md and ./CLAUDE.md; within ./docs/architecture.md; ~/.claude/CLAUDE.md and ~/.claude/rules/commit-messages.md (saves about 226 tokens)
     12 duplicated line(s) across always-loaded files. Keep each rule in one place.
  4. [medium] ~/.claude/rules/typescript-style.md (saves about 201 tokens)
     Loads in every session but looks language-specific. Add frontmatter `paths: ["**/*.{ts,tsx}"]` so it loads only when matching files are touched.
  5. [medium] ./.claude/rules/python-scripts.md (saves about 94 tokens)
     Loads in every session but looks language-specific. Add frontmatter `paths: ["**/*.py"]` so it loads only when matching files are touched.
  6. [medium] ~/.claude/projects/<project-key>/memory/MEMORY.md
     241 lines; only the first 200 lines (or 25 KB) load at start, so the rest is invisible to the agent. Keep MEMORY.md as a short index and move details to topic files.
  7. [low] ./CLAUDE.md (saves about 341 tokens)
     23 lines of fenced code examples (about 341 tokens). Examples rarely need to be in every session; move them to a reference file.
  8. [low] ~/.claude/skills/release-notes/SKILL.md
     Description is 711 characters and loads in every session. Say what it does and when to use it in about 400.
  9. [info] plugins
     Enabled but not found on disk, so not measured: ghost-plugin@demo-market.
  10. [info] MCP servers
     4 configured (postgres, sentry, github, browser). Their tool names and server instructions load at start; the size depends on each server and is not measured by this script. Disable servers a project does not use.

OpenAI Codex: about 219 tokens load at every session start
  files 219 | skill and command listing 0 | agent listing 0

   #  tokens  share  kind              source
   1     156    71%  agents-md         ./AGENTS.md
   2      63    29%  agents-md         ~/.codex/AGENTS.md

  Suggested cuts
  1. [medium] ~/.codex/AGENTS.md and ./AGENTS.md (saves about 14 tokens)
     1 duplicated line(s) across always-loaded files. Keep each rule in one place.
  2. [info] MCP servers
     1 configured (docs). Their tool names and server instructions load at start; the size depends on each server and is not measured by this script. Disable servers a project does not use.
```

## Por qué no hay una skill de compactación o traspaso

Dos fuentes ofrecen checkpoints de sesión y restauración después de compactar. Claude Code y
Codex ya compactan solos, y una nota de traspaso solo sirve si la siguiente sesión la lee, lo que
suma tokens de entrada. No tuvimos ningún caso de benchmark en el que una skill así redujera
tokens de forma medible sin perder información, así que quedó fuera.

## Limitaciones

- Los conteos de la auditoría son estimaciones. Las definiciones de herramientas MCP no se miden;
  usa `/context` en Claude Code para ver el número real.
- El tope de la lista de skills se modela a partir de la documentación; el orden real en que se
  descartan descripciones depende de tu historial de uso, que el script no ve.
- Los benchmarks cubren Claude Haiku y Sonnet a través de la CLI de Claude Code. Las skills siguen
  el formato Agent Skills y cargan en OpenAI Codex, pero no hicimos benchmarks con Codex ni con
  modelos GPT.
