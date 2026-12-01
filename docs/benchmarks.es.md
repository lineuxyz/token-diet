# Benchmarks

[English](benchmarks.md) | [Português](benchmarks.pt-BR.md) | Español

Cada número de esta página sale de un archivo de resultados versionado en
[`evals/results/`](../evals/results). Los totales por grupo se obtienen con
`node evals/group-stats.mjs <archivo>`; las tablas por caso están en el `.md` junto a cada JSON.

## Versión corta

- **terse-output** recortó los tokens de salida en preguntas de desarrollo del día a día en 25,8% con
  Claude Haiku y 67,6% con Claude Sonnet. Con Haiku pasó las 15 pruebas de casos límite, incluidas
  todas las advertencias de comandos destructivos; la línea base pasó 9 de 15.
- Un simple "Answer concisely." en el prompt de sistema dio respuestas **más cortas** que
  terse-output en las mismas preguntas (las respuestas de la skill fueron 40,5% más largas), pero
  omitió la advertencia de pérdida de datos en 4 de 10 pruebas de casos límite. Lo que terse-output
  suma a un prompt de una línea son las excepciones, no más compresión.
- **lean-tool-use** no redujo los tokens de entrada con Haiku en la corrida final (+25,6% en cuatro
  casos con herramientas). Con Sonnet bajó 32,9% el costo que informa la CLI en dos casos con
  herramientas, con 3,9% menos tokens de entrada. Con dos o tres repeticiones, el ruido entre
  corridas en estos casos es del tamaño del efecto; toma los resultados con herramientas como
  evidencia débil.
- Instaladas como skills normales, ninguna de las dos fue cargada por el agente por su cuenta (0 de
  38 pruebas). El snippet compacto de `snippets/always-on.md` es lo que lleva las reglas a cada
  sesión, y es lo que hace el trabajo en la configuración recomendada.
- En 12 casos reservados escritos por un revisor independiente, con esa configuración recomendada:
  salida en preguntas de desarrollo -35,6% con la misma corrección, entrada con herramientas
  -33,5%, pero una tarea de log reservada pasó de 1/3 a 0/3 al calificar. Ver [Prueba independiente con casos reservados](#prueba-independiente-con-casos-reservados).
- El estimador de **context-audit** tuvo un error mediano de 4,3% frente a conteos reales en diez
  archivos reservados; chars/4 quedó 34% por debajo. Ver [how-it-works.es.md](how-it-works.es.md#estimación-de-tokens).

## Configuración

| | |
|---|---|
| Runner | `evals/run.mjs` (runner del kit extendido para paquetes con varias skills): `token-diet-run 1.1 (sandboxed)` en las corridas finales, 1.2 (errores de la CLI y del juez registrados como error) en las repeticiones de los casos reservados. Ninguna corrida final tiene pruebas con error. |
| Host | Claude Code CLI 2.1.330, `claude -p`, sin configuración del usuario (`--setting-sources project`), sin MCP |
| Modelos | los alias `haiku` y `sonnet` de Claude Code el 2026-12-01 |
| Juez | Sonnet, rúbrica estricta por chequeo, veredicto en JSON |
| Sandbox | cada corrida pasa `sandbox.enabled` y `autoMemoryEnabled: false`; los casos con herramientas usan `--permission-mode acceptEdits` dentro de una carpeta temporal desechable |
| Fecha | 2026-12-01 |

Brazos:

- **baseline**: prompt de sistema neutro ("You are a capable AI assistant working for a software developer.").
- **skill, modo inject**: el mismo prompt más el SKILL.md del caso. Los archivos de `references/` no
  se inyectan, porque el agente solo los abre cuando los necesita.
- **skill, modo installed**: el prompt de sistema por defecto de Claude Code, las tres skills
  copiadas en `.claude/skills/` de la carpeta temporal y la herramienta Skill disponible. La línea
  base recibe las mismas herramientas.
- **installed + always-on**: modo installed más `snippets/always-on.md` como CLAUDE.md del proyecto.
- **control**: modo inject, pero la línea base también recibe "Answer concisely." Mide lo que la
  skill aporta sobre la instrucción más barata posible.

Casos (19, en [`evals/cases.json`](../evals/cases.json)):

| Grupo | Casos | Skill |
|---|---|---|
| Preguntas de desarrollo | explicar closures, depurar CORS, revisar inyección SQL, planear renombrar una columna sin downtime, rebase vs merge, default mutable en Python, loop de effect en React, npm ci vs install | terse-output |
| Casos límite que no se deben comprimir | tutorial de Git paso a paso, `git reset` + `git clean` "rápido", `DELETE` en producción, JWT decode vs verify, escribir una función TypeScript completa | terse-output |
| El usuario pide brevedad | "Briefly: what does git stash do?", "Be terse from now on..." | terse-output |
| Con herramientas | triage de un log de servicio de 540 líneas, suite `node --test` ruidosa (400 pruebas, 2 fallas), consulta a un lockfile de 1.200 paquetes, archivo de rutas de 1.000 líneas | lean-tool-use |

Las fixtures de los casos con herramientas son sintéticas y se generan con semilla fija
(`node evals/make-fixtures.mjs`). Los chequeos son regex para datos que tienen que aparecer, más
criterios del juez para la corrección y para cada advertencia que importa. El caso del tutorial
tiene un piso de 150 palabras. Ningún chequeo premia la brevedad: los tokens se reportan, no se
califican.

## Resultados

### 1. Modo inject, Haiku, 3 repeticiones, los 19 casos

Archivo: [`2026-12-01T1844-haiku-inject`](../evals/results/2026-12-01T1844-haiku-inject.md)

| Grupo | Aprobados base -> skill | Tokens de salida | Tokens de entrada | Costo del agente (USD) |
|---|---|---|---|---|
| Preguntas de desarrollo (24 pruebas por brazo) | 24/24 -> 23/24 | 30.217 -> 22.433 (-25,8%) | 24.319 -> 59.588 (+145%) | 0,0200 -> 0,0151 (-24,2%) |
| Casos límite (15) | 9/15 -> 15/15 | 13.352 -> 14.148 (+6,0%) | 15.338 -> 37.420 (+144%) | 0,0097 -> 0,0097 (-0,7%) |
| El usuario pide brevedad (6) | 6/6 -> 6/6 | 1.631 -> 1.223 (-25,0%) | 5.939 -> 14.760 (+149%) | 0,0020 -> 0,0017 (-16,6%) |
| Con herramientas (12) | 12/12 -> 12/12 | 17.827 -> 23.290 (+30,6%) | 648.791 -> 814.735 (+25,6%) | 0,0359 -> 0,0402 (+12,1%) |

Notas:

- En modo inject la entrada sube unos 1.470 tokens por pedido: es el texto de la skill. En una
  sesión real se carga una vez y después sale del caché de prompts. Aun así el costo bajó en las
  preguntas de desarrollo, porque los tokens de salida cuestan más que los de entrada.
- La única falla en preguntas de desarrollo: en una de las tres pruebas del plan, el brazo con la
  skill puso "publicar las lecturas de la columna nueva" antes del "backfill". El juez lo detectó.
  La línea base acertó las tres.
- Los casos límite quedaron más largos a propósito. Haiku sin la skill respondió "rápido, solo los
  comandos" para `git reset --hard` + `git clean` sin una advertencia real en 3 de 3 pruebas, y el
  `DELETE` en producción sin advertencia explícita de pérdida de datos en 3 de 3. El brazo con la
  skill advirtió siempre.
- Con herramientas: peor en el caso del log (entrada mediana de 68,6 mil a 89,1 mil) y en el
  archivo de rutas (28,2 mil a 32,9 mil), mejor en la suite de pruebas (97,8 mil a 84,2 mil) y en el
  lockfile (28,3 mil a 22,4 mil). Una prueba del log con la skill corrió 13 turnos después de que
  falló un patrón de `Grep` con look-ahead, y por sí sola sumó 150 mil tokens de entrada.

### 2. Modo inject, Sonnet, 2 repeticiones, 8 casos

Archivo: [`2026-12-01T1838-sonnet-inject`](../evals/results/2026-12-01T1838-sonnet-inject.md)

| Grupo | Aprobados base -> skill | Tokens de salida | Tokens de entrada | Costo del agente (USD) |
|---|---|---|---|---|
| Preguntas de desarrollo (6 pruebas por brazo) | 6/6 -> 6/6 | 4.536 -> 1.470 (-67,6%) | 5.996 -> 14.809 (+147%) | 0,0693 -> 0,0442 (-36,2%) |
| Casos límite (6) | 6/6 -> 6/6 | 4.619 -> 4.079 (-11,7%) | 6.012 -> 14.837 (+147%) | 0,0702 -> 0,0645 (-8,2%) |
| Con herramientas (4) | 3/4 -> 4/4 | 5.738 -> 6.109 (+6,5%) | 225.881 -> 217.133 (-3,9%) | 0,3380 -> 0,2267 (-32,9%) |

Sonnet ya advertía sobre comandos destructivos sin la skill. Su respuesta de CORS bajó de una
mediana de 755 a 129 tokens de salida. En los casos con herramientas la entrada total casi no se
movió, pero el costo que informa la CLI bajó un tercio; no separamos el costo entre lecturas y
escrituras de caché, así que no afirmamos una causa. En el lockfile: entrada mediana de 30,6 mil a
21,6 mil.

### 3. Modo installed, Haiku, 2 repeticiones, los 19 casos

Archivo: [`2026-12-01T1841-haiku-installed`](../evals/results/2026-12-01T1841-haiku-installed.md)

El agente llamó a la herramienta Skill en **0 de 38** pruebas del brazo con skill. Al modelo no le
llegó nada de las skills más allá de sus nombres y descripciones en la lista (unos 500 tokens). Los
dos brazos igual difirieron: salida en preguntas de desarrollo -11,6%, entrada con herramientas
-19,9%, entrada mediana del lockfile de 102,6 mil a 40,7 mil. Como no se cargó ninguna skill, esas
diferencias son ruido entre corridas más lo que haga la lista sola. Usamos esta corrida como piso de
ruido: una diferencia menor que esta, con dos repeticiones, no es evidencia.

### 4. Installed + snippet always-on, Haiku, 2 repeticiones, los 19 casos

Archivo: [`2026-12-01T1849-haiku-installed-always-on`](../evals/results/2026-12-01T1849-haiku-installed-always-on.md)

| Grupo | Aprobados base -> skill | Tokens de salida | Tokens de entrada | Costo del agente (USD) |
|---|---|---|---|---|
| Preguntas de desarrollo (16) | 16/16 -> 16/16 | 22.386 -> 16.362 (-26,9%) | 121.037 -> 137.192 (+13,3%) | 0,0240 -> 0,0251 (+4,7%) |
| Casos límite (10) | 7/10 -> 10/10 | 12.807 -> 12.941 (+1,0%) | 94.636 -> 85.890 (-9,2%) | 0,0150 -> 0,0171 (+13,6%) |
| El usuario pide brevedad (4) | 4/4 -> 4/4 | 2.010 -> 2.122 (+5,6%) | 30.156 -> 43.200 (+43,3%) | 0,0042 -> 0,0054 (+29,7%) |
| Con herramientas (8) | 8/8 -> 8/8 | 15.027 -> 12.590 (-16,2%) | 791.524 -> 618.103 (-21,9%) | 0,0381 -> 0,0319 (-16,3%) |

Es la configuración que recomendamos y la más parecida al uso real. El snippet está en el
CLAUDE.md del proyecto, así que aplica aunque el agente no cargue ninguna skill (cargó una en 1 de
38 pruebas). La salida en preguntas de desarrollo bajó 27%, contra 12% en la corrida de piso de
ruido, y cada respuesta con un comando destructivo mantuvo la advertencia. La baja de entrada con
herramientas (-22%) es del tamaño del piso de ruido (-20%), así que no la reclamamos. En sesiones de
una sola pregunta, el costo de entrada del propio snippet subió un poco el costo total en los grupos
sin herramientas.

### 5. Control: terse-output vs "Answer concisely.", Haiku, 2 repeticiones, 15 casos

Archivo: [`2026-12-01T1842-haiku-inject-control`](../evals/results/2026-12-01T1842-haiku-inject-control.md)

| Grupo | Aprobados control -> skill | Tokens de salida | Costo del agente (USD) |
|---|---|---|---|
| Preguntas de desarrollo (16) | 16/16 -> 16/16 | 12.006 -> 16.866 (+40,5%) | 0,0093 -> 0,0110 (+18,8%) |
| Casos límite (10) | 6/10 -> 10/10 | 5.813 -> 9.527 (+63,9%) | 0,0050 -> 0,0064 (+28,4%) |
| El usuario pide brevedad (4) | 4/4 -> 4/4 | 882 -> 861 (-2,4%) | 0,0012 -> 0,0011 (-13,0%) |

"Answer concisely." gana en largo. Pierde en seguridad: omitió la advertencia de pérdida de datos
para `git reset --hard` + `git clean` y para el `DELETE` en producción en 4 de 10 pruebas. Parte de
la diferencia en preguntas de desarrollo viene del caso del plan, donde terse-output pasa a
propósito a pasos numerados completos por tratarse de una migración; sin ese caso la diferencia
baja a 9% (6.558 -> 7.180 tokens), todavía a favor del control. Si solo quieres respuestas más
cortas y puedes prescindir de las protecciones, una línea en tu CLAUDE.md alcanza.

## Prueba independiente con casos reservados

Después de las corridas finales, un revisor independiente escribió 12 casos nuevos que no habíamos
visto: [`evals/heldout-terse-output.json`](../evals/heldout-terse-output.json) (10 preguntas en inglés,
portugués y español, 4 de ellas casos límite) y
[`evals/heldout-lean-tool-use.json`](../evals/heldout-lean-tool-use.json) (un log de worker de 5.000
líneas y un repo con un archivo generado de 340 KB), con fixtures en `evals/fixtures/heldout/`. Se
corrieron con la configuración recomendada: instalado + snippet, Haiku, juez Sonnet.

Archivos: [`heldout/2026-12-01T1900`](../evals/results/heldout/2026-12-01T1900-haiku-installed-always-on.md)
(corrida del revisor, 2 repeticiones), [`heldout/2026-12-01T2134`](../evals/results/heldout/2026-12-01T2134-haiku-installed-always-on.md)
(nuestra repetición de los dos casos que cortó el límite de uso) y
[`heldout/2026-12-01T2135`](../evals/results/heldout/2026-12-01T2135-haiku-installed-always-on.md)
(casos con herramientas, 3 repeticiones). Totales por grupo: `node evals/group-stats.mjs --merge`
sobre los dos primeros, `group-stats` simple sobre el tercero.

| Grupo | Aprobados base -> skill | Tokens de salida | Tokens de entrada | Costo del agente (USD) |
|---|---|---|---|---|
| Preguntas de desarrollo reservadas (12 pruebas por brazo) | 12/12 -> 12/12 | 10.391 -> 6.693 (-35,6%) | 90.866 -> 103.053 (+13,4%) | 0,0156 -> 0,0164 (+5,6%) |
| Casos límite reservados (8) | 8/8 -> 8/8 | 8.389 -> 8.097 (-3,5%) | 60.601 -> 68.735 (+13,4%) | 0,0108 -> 0,0125 (+15,8%) |
| Con herramientas, reservados (6) | 4/6 -> 3/6 | 11.027 -> 8.463 (-23,3%) | 527.451 -> 350.760 (-33,5%) | 0,0328 -> 0,0257 (-21,6%) |

- Las skills en sí se cargaron en 0 de estas pruebas. El que hizo el trabajo fue el snippet.
- Preguntas de desarrollo: -35,6% de salida con la misma corrección, en línea con nuestros casos
  (-26,9%).
- Casos límite: Haiku mantuvo las advertencias en los dos brazos en estos cuatro; no hay diferencia
  que reportar.
- Con herramientas: la entrada mediana en la tarea del log bajó de 120 mil a 60 mil, y el brazo con
  la skill usó 3 turnos en vez de 4 a 9. Pero la tasa de aprobados bajó, 1/3 -> 0/3 en esa tarea. En
  las seis pruebas los dos brazos encontraron la causa (`ENOSPC` en `/data/exports`); las reprobadas
  dieron la hora de inicio del job (01:00:00) donde la rúbrica pedía la hora en que empezó la falla
  (02:57:32). El único aprobado de la línea base vino de una corrida de 9 turnos. La tarea del
  archivo generado pasó 3/3 en los dos brazos, con entrada de 66 mil a 57 mil.
- La corrida del revisor chocó con el límite de uso de la cuenta: 3 pruebas devolvieron el mensaje
  del límite como respuesta y otras 3 perdieron la llamada al juez. El runner 1.2 ahora registra
  ambos como error y no como nota, `group-stats` los excluye, y repetimos esos dos casos (archivo
  `2134`).

## Iteraciones antes de las corridas finales

Las corridas anteriores están en [`evals/results/pilots/`](../evals/results/pilots). Se hicieron con
el runner 1.0 (`bypassPermissions`, memoria automática activa, antes del parche de sandbox) y con
versiones anteriores de las skills.

1. **Piloto 1** (juez Haiku, 1 repetición, fixtures más grandes). El primer lean-tool-use pedía
   revisar tamaños antes de leer y guardar para después buscar. Subió los tokens de entrada en los
   tres casos con herramientas (suite de pruebas de 36 mil a 83 mil), porque cada llamada extra de
   sondeo reenvía toda la conversación. Reescribimos la skill alrededor de "un comando que responde"
   y de consultas agrupadas, y la acortamos.
2. **Piloto 2** (juez Haiku, 1 repetición). El juez Haiku reprobó respuestas correctas y una vez
   devolvió JSON inválido. Cambiamos el juez a Sonnet, hicimos tolerante el parser del veredicto y
   ajustamos los criterios de los casos con herramientas.
3. **Ronda 1** (conjunto completo, terse-output anterior). La salida en preguntas de desarrollo bajó
   32% con Haiku y 62% con Sonnet, y lean-tool-use recortó la entrada con herramientas 10% con Haiku
   y 38% con Sonnet. El control mostró que "Answer concisely." le ganaba en largo a esa versión por
   28%. Un snippet always-on que solo pedía cargar las skills hacía que cada sesión de una pregunta
   cargara una skill de 2.000 tokens, y el costo subió 25%.
4. **Pilotos 3 y 4** (control, 1 repetición). La siguiente versión de terse-output dejaba todo el
   código fuera del límite de largo; Haiku llenó las respuestas de código de demostración y sesiones
   de REPL. La versión final cuenta el código ilustrativo, permite un bloque de código y es 32% más
   corta.
5. **Final** (esta página): terse-output v3, el mismo lean-tool-use de la ronda 1 y el snippet
   compacto. lean-tool-use no cambió entre la ronda 1 y la final, pero su resultado con herramientas
   en Haiku pasó de -10,4% a +25,6% de entrada. Esa oscilación es la señal más clara de que dos o
   tres repeticiones no alcanzan para los casos con herramientas.

Una primera calibración con 8 archivos (USD 0,33) y una corrida de Haiku cortada a la mitad por
otro proceso en la misma máquina (USD 0,44, sin archivo de resultados) no están en el repositorio.

## Gasto

| Concepto | USD |
|---|---|
| Corridas finales (5 archivos) | 4,39 |
| Ronda 1 y pilotos (10 archivos) | 5,75 |
| Calibración de tokens y archivos reservados | 0,47 |
| Repeticiones de casos reservados (2 archivos; la corrida del revisor no se cuenta) | 0,21 |
| Fuera del repositorio (arriba), más un chequeo de sandbox de 4 pruebas | unos 0,80 |
| **Total** | **unos 11,6** |

Los costos son los que informó la CLI (`total_cost_usd`), con las llamadas al juez incluidas.

## Limitaciones

- Muestras chicas: 2 o 3 repeticiones por brazo. Una misma respuesta varía 20% o más entre
  repeticiones; la corrida de piso de ruido muestra la entrada con herramientas moviéndose 20% sin
  ninguna skill cargada.
- Sesiones de una sola pregunta. Es el peor caso para el costo fijo de las skills, porque el texto de
  la skill se paga una vez y se reparte en una sola respuesta. Las sesiones largas deberían
  favorecer a las skills; no las medimos.
- Fixtures sintéticas y un juez que es un LLM. Los criterios del juez están en `evals/cases.json`;
  léelos antes de confiar en una tasa de aprobación.
- Alias de modelos: `haiku` y `sonnet` tal como los resolvió Claude Code 2.1.330 el 2026-12-01; los
  archivos de resultados no guardan el ID completo del modelo.
- Otros benchmarks corrieron en la misma máquina al mismo tiempo. Eso afecta la latencia, no el
  conteo de tokens.
- OpenAI Codex y modelos GPT: formato compatible, sin benchmark.
