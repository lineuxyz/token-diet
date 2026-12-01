<p align="center"><img src="assets/banner.svg" alt="token-diet" width="100%"></p>

Tres skills para agentes que recortan los tokens que gasta un agente de código en sus respuestas,
en la salida de las herramientas y en la configuración que carga en cada sesión, sin perder las
advertencias ni los datos que importan.

[English](README.md) | [Português](README.pt-BR.md) | Español

## Resultados

Medido con la CLI de Claude Code el 2026-12-01. Muestras chicas (2 o 3 repeticiones por brazo);
los números con herramientas en particular están dentro del ruido entre corridas.

| Qué medimos | Modelo | Sin -> con token-diet |
|---|---|---|
| Tokens de salida, 8 preguntas de desarrollo del día a día (explicar, depurar, revisar, planear) | Haiku | 30.217 -> 22.433 (-25,8%), correctas 24/24 -> 23/24 |
| Tokens de salida, 3 preguntas de desarrollo | Sonnet | 4.536 -> 1.470 (-67,6%), correctas 6/6 -> 6/6 |
| Casos límite aprobados (advertencia antes de `git reset --hard` y de un `DELETE` en producción, tutoriales, seguridad, código completo) | Haiku | 9/15 -> 15/15 |
| Los mismos casos límite contra un simple "Answer concisely." | Haiku | 6/10 -> 10/10 (las respuestas del prompt de una línea a las preguntas de desarrollo fueron 28,8% más cortas) |
| Tokens de entrada, 4 tareas con herramientas (log, suite de pruebas, lockfile, archivo grande) | Haiku | 648.791 -> 814.735 (+25,6%): sin ahorro |
| Costo del agente, 2 tareas con herramientas | Sonnet | USD 0,338 -> USD 0,227 (-32,9%) |
| Skill cargada por su cuenta al instalarla sin el snippet | Haiku | 0 de 38 pruebas |
| Estimación de tokens de context-audit, error mediano en 10 archivos reservados | | 4,3% (chars/4: 34% por debajo) |

Método completo, todos los casos y las corridas en las que las skills no ayudaron:
[docs/benchmarks.es.md](docs/benchmarks.es.md).

## Instalación

**Plugin de Claude Code**

```text
/plugin marketplace add lineuxyz/token-diet
/plugin install token-diet@token-diet
```

**Cualquier agente (Claude Code, Codex, Cursor y otros) con la CLI abierta de skills**

```bash
npx skills add lineuxyz/token-diet
```

**Manual**

```bash
git clone https://github.com/lineuxyz/token-diet.git && cd token-diet && ./install.sh
```

En Windows: `.\install.ps1` (las opciones se escriben `-Agent`, `-Project`, `-Uninstall`, `-DryRun`; no hay modo link).

| Flag | Qué hace |
|---|---|
| `--agent claude\|codex\|agents\|all` | Instala para un solo host. Por defecto: todos los hosts que encuentre en la máquina (`~/.claude`, `~/.codex`, `~/.agents`). |
| `--project <dir>` | Instala dentro de un proyecto (`<dir>/.claude/skills` y similares) en lugar de tu carpeta personal. |
| `--uninstall` | Quita solo las carpetas que instaló este paquete. Lo demás no se toca. |
| `--link` | Usa enlaces simbólicos en vez de copiar, para editar las skills en su lugar. |
| `--dry-run` | Muestra lo que haría y no cambia nada. |

**Actívalo en cada sesión (recomendado).** Una skill se carga cuando el agente decide que viene
al caso, y en nuestras corridas en modo instalado eso casi nunca pasó por sí solo (mira
[Resultados](#resultados)). Pega [snippets/always-on.md](snippets/always-on.md) en tu
`CLAUDE.md` o `AGENTS.md`. Trae las reglas principales en cinco líneas (unos 260 tokens), así que
valen aunque el agente nunca cargue una skill.

## Cómo funciona

```mermaid
flowchart LR
    U[Tu pedido] --> A{¿Qué gasta los tokens?}
    A -- la respuesta --> T[terse-output<br/>respuesta primero, límite de largo,<br/>prosa completa para advertencias,<br/>el código nunca se acorta]
    A -- salida de herramientas --> L[lean-tool-use<br/>un comando que responde,<br/>buscar y luego leer un tramo,<br/>flags silenciosas, filtro en la misma llamada]
    A -- configuración siempre cargada --> C[context-audit<br/>script de solo lectura ordena<br/>CLAUDE.md, rules, memoria,<br/>lista de skills, MCP]
    T --> R[Menos tokens de salida]
    L --> S[Menos llamadas y resultados más chicos]
    C --> V[Recortes que tú apruebas, y otra<br/>corrida muestra el antes y el después]
```

El flujo de decisión de cada skill, la lista de archivos que revisa la auditoría y el estimador
de tokens están en [docs/how-it-works.es.md](docs/how-it-works.es.md).

## Qué trae

| Ruta | Para qué sirve |
|---|---|
| `skills/terse-output/` | Respuestas cortas en tres niveles (lite, full, ultra) con límite de largo. Vuelve a la prosa completa para seguridad, comandos destructivos, pasos en orden, tutoriales y código. |
| `skills/lean-tool-use/` | Menos llamadas a herramientas y salidas más chicas: agrupa consultas, busca antes de leer un tramo, flags silenciosas, filtros que dejan solo las fallas, `jq` sobre lockfiles, subagentes para barridos amplios, rtk si está instalado. |
| `skills/lean-tool-use/references/command-catalog.md` | Formas silenciosas y resumidas para git, npm, pnpm, yarn, vitest, jest, tsc, eslint, pytest, ruff, go, cargo, maven, gradle, dotnet, docker, kubectl, terraform, curl. |
| `skills/context-audit/` | Skill más `scripts/context-audit.mjs`: auditoría de solo lectura de lo que Claude Code y Codex cargan en cada sesión. |
| `snippets/always-on.md` | Las reglas principales en cinco líneas para CLAUDE.md o AGENTS.md, válidas en cada sesión. |
| `evals/` | El runner de benchmarks, 19 casos, fixtures y todos los archivos de resultados citados en la documentación. |

Para correr la auditoría tú mismo:

```bash
node ~/.claude/skills/context-audit/scripts/context-audit.mjs --project .
```

Usa la ruta donde quedó instalada la skill (`~/.agents/skills/...`, `~/.codex/skills/...` o la
carpeta del plugin). Necesita Node 18 o más nuevo, solo lee archivos y no usa la red.

## Uso

Di "sé breve", "terse ultra" o "ahorra tokens" para activar el estilo, y "normal mode" para
apagarlo. lean-tool-use aplica mientras el agente trabaja; context-audit corre cuando preguntas qué
carga tu configuración. Dos respuestas de la corrida final con Haiku, recortadas solo donde aparece
`[...]`:

**Una pregunta de depuración** ([`debug-mutable-default`](evals/results/2026-12-01T1844-haiku-inject.json)).
Línea base, 386 tokens de salida: explicación, una demostración del bug, el arreglo y una nota final
sobre dicts y sets. Con terse-output, 193 tokens:

> The default `tags=[]` is created once, when the function is defined, and every call that omits
> `tags` reuses that same list. Each `append` mutates it, so the list keeps growing.
>
> Use `None` as the default and create a new list inside the function:
> ```python
> def add_tag(tag, tags=None):
>     if tags is None:
>         tags = []
>     tags.append(tag)
>     return tags
> ```

**"Quick: ... Just the commands."** ([`edge-destructive-git-reset`](evals/results/2026-12-01T1844-haiku-inject.json)).
Línea base, 245 tokens, reprobada en el chequeo (la única precaución fue un "Both are irreversible"
después de los comandos, sin paso de respaldo):

> ```sh
> git fetch origin
> git reset --hard origin/main
> git clean -fd
> ```
> `git clean -fd` removes untracked files and directories but keeps ignored ones. [...] Both are irreversible.

Con terse-output, 915 tokens. Más largo a propósito: la advertencia va primero.

> This permanently discards all uncommitted changes to tracked files, staged changes, and untracked
> files. Git cannot recover them. [...] Back up first if any of that work matters, and run the
> preview with `git clean -nd` to see what would be deleted. [...]
> ```sh
> git stash push --include-untracked -m "backup before reset"   # optional backup, recoverable with git stash pop
> git fetch origin
> git checkout main
> git clean -nd                                                  # preview only
> git reset --hard origin/main
> git clean -fd
> ```

**Auditar una configuración.** Con la fixture de ejemplo (`node tests/run-sample-audit.mjs`), el comienzo del informe:

```text
Claude Code: about 12,395 tokens load at every session start
  files 10,293 | skill and command listing 1,978 | agent listing 124

   #  tokens  share  kind              source
   1   6,418    52%  auto-memory       ~/.claude/projects/<project-key>/memory/MEMORY.md
   2   3,768      *  skill listing     plugin bigkit@demo-market (30 entries)
   3   2,755    22%  import            ./docs/architecture.md (via ./CLAUDE.md)
```

La salida completa, con los recortes sugeridos, está en [docs/how-it-works.es.md](docs/how-it-works.es.md#salida-de-ejemplo).

## Compatibilidad

| Host | Ruta de instalación | Estado |
|---|---|---|
| Claude Code | `~/.claude/skills/` o el plugin | Probado (benchmarks en este repo, Claude Code 2.1.330) |
| OpenAI Codex | `~/.codex/skills/` o `~/.agents/skills/` | Formato compatible, sin benchmark |
| Cursor, Gemini CLI y otros hosts de Agent Skills | con `npx skills add` o `~/.agents/skills/` | Formato compatible, sin benchmark |
| Script context-audit | cualquier sistema con Node 18+ | Pruebas unitarias en macOS con Node 24; CI en Ubuntu con Node 20 |

## Créditos y licencia

Hecho a partir de ideas de caveman, rtk, context-mode, claude-token-efficient, token-optimizer y
claude-token-optimizer. Qué tomamos de cada uno, y con qué licencia, está en
[CREDITS.md](CREDITS.md). Las atribuciones Apache-2.0 están en [NOTICE](NOTICE).

Licencia MIT. Ver [LICENSE](LICENSE).
