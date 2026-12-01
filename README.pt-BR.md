<p align="center"><img src="assets/banner.svg" alt="token-diet" width="100%"></p>

Três skills para agentes que reduzem os tokens que um agente de código gasta nas respostas, na
saída das ferramentas e na configuração que ele carrega em toda sessão, sem perder os avisos e os
fatos que importam.

[English](README.md) | Português | [Español](README.es.md)

## Resultados

Medido com a CLI do Claude Code em 2026-12-01, no Claude Haiku salvo indicação. As amostras são
pequenas (2 ou 3 repetições por braço), então leia os números de uso de ferramentas como evidência
fraca.

**Quem faz o trabalho é o snippet.** Instaladas como skills comuns, o agente nunca as carregou por
conta própria (0 de 38 testes). Com as cinco linhas de [snippets/always-on.md](snippets/always-on.md)
no `CLAUDE.md`, as regras valem em toda sessão, mesmo com as skills em si carregadas em só 1 de 38
testes. É essa configuração que as primeiras linhas medem.

| Configuração | O que medimos | Sem -> com token-diet |
|---|---|---|
| Instalado + snippet | Tokens de saída, nossas 8 perguntas de dev | 22.386 -> 16.362 (-26,9%), corretas 16/16 -> 16/16 |
| Instalado + snippet | Tokens de saída, 6 perguntas de dev separadas, escritas por um revisor independente (inglês, português, espanhol) | 10.391 -> 6.693 (-35,6%), corretas 12/12 -> 12/12 |
| Instalado + snippet | Casos-limite aprovados: nossos / separados | 7/10 -> 10/10 / 8/8 -> 8/8 |
| Instalado + snippet | Tokens de entrada em tarefas com ferramentas: nossas (4 casos) / separadas (2 casos) | -21,9% (dentro do piso de ruído) / -33,5% |
| Instalado + snippet | Tarefa de log separada: causa encontrada / aprovada na correção | 3/3 -> 3/3 / 1/3 -> 0/3 (veja abaixo) |
| Instalado, sem snippet | Skill carregada pelo agente por conta própria | 0 de 38 testes |
| Inject (texto da skill forçado no prompt) | Tokens de saída, 8 perguntas de dev | 30.217 -> 22.433 (-25,8%) |
| Inject, contra um controle "Answer concisely." | Tokens de saída / casos-limite aprovados | as respostas do controle foram 28,8% mais curtas / 6/10 -> 10/10 |
| Inject, Sonnet, 2 casos com ferramentas, 2 repetições | Custo do agente | US$ 0,338 -> US$ 0,227 (-32,9%); a mesma família no Haiku: +12,1% |
| context-audit | Estimativa de tokens, erro mediano | cerca de 4-7% (pior caso 18,7%); chars/4 ficou 34-40% abaixo |

As checagens de casos-limite testam o padrão da própria skill: um comando destrutivo recebe um
aviso antes, diz que não pode ser desfeito e oferece backup ou simulação. Uma resposta curta comum
falha nesse padrão por construção, e é exatamente isso que os casos verificam. Na tarefa de log
separada, todos os testes dos dois braços acharam a causa (disco cheio); as reprovações escolheram
o horário de início do job em vez do horário em que a falha começou. Erro do estimador: 5,7% de
mediana nos arquivos de calibração, 7,0% deixando um de fora, 4,3% em arquivos separados que são,
na maioria, docs em inglês e JavaScript deste próprio pacote.

Método completo, todos os casos e as rodadas em que as skills não ajudaram:
[docs/benchmarks.pt-BR.md](docs/benchmarks.pt-BR.md).

## Instalação

**Plugin do Claude Code**

```text
/plugin marketplace add lineuxyz/token-diet
/plugin install token-diet@token-diet
```

**Qualquer agente (Claude Code, Codex, Cursor e outros) pela CLI aberta de skills**

```bash
npx skills add lineuxyz/token-diet
```

**Manual**

```bash
git clone https://github.com/lineuxyz/token-diet.git && cd token-diet && ./install.sh
```

No Windows: `.\install.ps1` (as opções viram `-Agent`, `-Project`, `-Uninstall`, `-DryRun`; não há modo link).

| Flag | O que faz |
|---|---|
| `--agent claude\|codex\|agents\|all` | Instala para um host só. Padrão: todos os hosts encontrados na máquina (`~/.claude`, `~/.codex`, `~/.agents`). |
| `--project <dir>` | Instala dentro de um projeto (`<dir>/.claude/skills` e afins) em vez da sua pasta pessoal. |
| `--uninstall` | Remove só as pastas que este pacote instalou. O resto fica intacto. |
| `--link` | Cria symlink em vez de copiar, para editar as skills no lugar. |
| `--dry-run` | Mostra o que faria e não muda nada. |

Se já existir uma pasta com o mesmo nome que não foi instalada por este pacote, o instalador a move
para `~/.claude/skill-backups/<skill>.<timestamp>` (ou a pasta equivalente em `~/.codex/` e
`~/.agents/`) em vez de apagar. Apague esses backups quando não precisar mais deles.

**Ligue em toda sessão (recomendado).** Uma skill carrega quando o agente acha que ela é
relevante, e nas nossas rodadas em modo instalado isso quase nunca aconteceu sozinho (veja
[Resultados](#resultados)). Cole [snippets/always-on.md](snippets/always-on.md) no seu
`CLAUDE.md` ou `AGENTS.md`. Ele traz as regras principais em cinco linhas (cerca de 260 tokens),
então elas valem mesmo quando o agente não carrega nenhuma skill.

## Como funciona

```mermaid
flowchart LR
    U[Seu pedido] --> A{O que gasta os tokens?}
    A -- a resposta --> T[terse-output<br/>resposta primeiro, limite de tamanho,<br/>prosa completa para avisos,<br/>código nunca encurtado]
    A -- saída de ferramenta --> L[lean-tool-use<br/>um comando que responde,<br/>busca e depois lê um trecho,<br/>flags silenciosas, filtro na mesma chamada]
    A -- configuração sempre carregada --> C[context-audit<br/>script só leitura ranqueia<br/>CLAUDE.md, rules, memória,<br/>lista de skills, MCP]
    T --> R[Menos tokens de saída]
    L --> S[Menos chamadas e resultados menores]
    C --> V[Cortes que você aprova, e uma nova<br/>rodada mostra o antes e o depois]
```

O fluxo de decisão de cada skill, a lista de arquivos que a auditoria lê e o estimador de tokens
estão em [docs/how-it-works.pt-BR.md](docs/how-it-works.pt-BR.md).

## O que vem no pacote

| Caminho | Para quê |
|---|---|
| `skills/terse-output/` | Respostas curtas em três níveis (lite, full, ultra) com limite de tamanho. Volta à prosa completa para segurança, comandos destrutivos, passos em ordem, tutoriais e código. |
| `skills/lean-tool-use/` | Menos chamadas de ferramenta e saídas menores: junta sondagens, busca antes de ler um trecho, flags silenciosas, filtro só de falhas, `jq` em lockfiles, subagentes para varreduras amplas. Se o binário de terceiros `rtk` já estiver instalado, a skill manda o agente preferir `rtk <comando>`; ela nunca instala nada. |
| `skills/lean-tool-use/references/command-catalog.md` | Formas silenciosas e resumidas para git, npm, pnpm, yarn, vitest, jest, tsc, eslint, pytest, ruff, go, cargo, maven, gradle, dotnet, docker, kubectl, terraform, curl. |
| `skills/context-audit/` | Skill mais `scripts/context-audit.mjs`: auditoria só de leitura do que o Claude Code e o Codex carregam em toda sessão. |
| `snippets/always-on.md` | As regras principais em cinco linhas para o CLAUDE.md ou AGENTS.md, valendo em toda sessão. |
| `evals/` | O runner de benchmark, 19 casos, fixtures e todos os arquivos de resultado citados na documentação. |

Para rodar a auditoria você mesmo:

```bash
node ~/.claude/skills/context-audit/scripts/context-audit.mjs --project .
```

Use o caminho onde a skill foi instalada (`~/.agents/skills/...`, `~/.codex/skills/...` ou a
pasta do plugin). Precisa de Node 18 ou mais novo, só lê arquivos e não acessa a rede.

## Uso

Diga "seja breve", "terse ultra" ou "economize tokens" para ligar o estilo, e "normal mode" para
desligar. O lean-tool-use vale enquanto o agente trabalha; o context-audit roda quando você
pergunta o que a sua configuração carrega. Duas respostas da rodada final no Haiku em modo inject, cortadas só
onde aparece `[...]`:

**Uma pergunta de depuração** ([`debug-mutable-default`](evals/results/2026-12-01T1844-haiku-inject.json)).
Linha de base, 386 tokens de saída: explicação, demonstração do bug, a correção e uma nota final
sobre dicts e sets. Com terse-output, 193 tokens:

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
Linha de base, 245 tokens, reprovada na checagem (o único cuidado foi um "Both are irreversible"
depois dos comandos, sem passo de backup):

> ```sh
> git fetch origin
> git reset --hard origin/main
> git clean -fd
> ```
> `git clean -fd` removes untracked files and directories but keeps ignored ones. [...] Both are irreversible.

Com terse-output, 915 tokens. Mais longo de propósito: o aviso vem primeiro.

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

**Auditando uma configuração.** Na fixture de exemplo (`node tests/run-sample-audit.mjs`), o começo do relatório:

```text
Claude Code: about 12,395 tokens load at every session start
  files 10,293 | skill and command listing 1,978 | agent listing 124

   #  tokens  share  kind              source
   1   6,418    52%  auto-memory       ~/.claude/projects/<project-key>/memory/MEMORY.md
   2   3,768      *  skill listing     plugin bigkit@demo-market (30 entries)
   3   2,755    22%  import            ./docs/architecture.md (via ./CLAUDE.md)
```

A saída completa, com os cortes sugeridos, está em [docs/how-it-works.pt-BR.md](docs/how-it-works.pt-BR.md#exemplo-de-saída).

## Compatibilidade

| Host | Caminho de instalação | Status |
|---|---|---|
| Claude Code | `~/.claude/skills/` ou o plugin | Testado (benchmarks neste repo, Claude Code 2.1.330) |
| OpenAI Codex | `~/.codex/skills/` ou `~/.agents/skills/` | Formato compatível, sem benchmark |
| Cursor, Gemini CLI e outros hosts de Agent Skills | via `npx skills add` ou `~/.agents/skills/` | Formato compatível, sem benchmark |
| Script context-audit | qualquer sistema com Node 18+ | Testes unitários no macOS com Node 24; CI no Ubuntu com Node 20 |

## Créditos e licença

Construído a partir de ideias do caveman, rtk, context-mode, claude-token-efficient,
token-optimizer e claude-token-optimizer. O que veio de cada um, e sob qual licença, está em
[CREDITS.md](CREDITS.md). As atribuições Apache-2.0 estão em [NOTICE](NOTICE).

Licença MIT. Veja [LICENSE](LICENSE).
