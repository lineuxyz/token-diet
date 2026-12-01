# Como o token-diet funciona

[English](how-it-works.md) | Português | [Español](how-it-works.es.md)

Um agente de código gasta tokens em três lugares. O token-diet tem uma skill para cada um.

| Onde os tokens vão | Com que frequência você paga | Skill |
|---|---|---|
| As respostas do agente | uma vez por resposta, a preço de saída | `terse-output` |
| Resultados de ferramentas (leitura de arquivos, saída de comandos) | em todo turno seguinte, porque a conversa inteira é reenviada | `lean-tool-use` |
| Configuração sempre carregada (CLAUDE.md, AGENTS.md, rules, memória, descrições de skills e agentes) | em todo turno de toda sessão | `context-audit` |

## terse-output

A skill é um conjunto de regras, não um personagem. Ela entra quando o usuário pede respostas
curtas ("seja breve", "tl;dr", "economize tokens", "caveman mode") e continua ligada na sessão.

```mermaid
flowchart TD
    A[Rascunho da resposta] --> B{Este trecho envolve segurança,<br/>um comando destrutivo,<br/>passos em ordem ou pedido de detalhe?}
    B -- sim --> C[Escreva esse trecho em frases completas.<br/>Aviso antes do comando.<br/>Sem limite de tamanho.]
    B -- não --> D{Código, comando, caminho,<br/>número ou mensagem de erro?}
    D -- sim --> E[Mantenha literal]
    D -- não --> F[Corte abertura, fechamento, seções de enchimento,<br/>candidatos e exemplos extras]
    F --> G{Dentro do limite<br/>do nível?}
    G -- não --> F
    G -- sim --> H[Confira: todo não/nunca/só/a menos que<br/>e toda ressalva continuam lá]
    C --> H
    E --> H
    H --> I[Enviar]
```

Três escolhas separam a skill de um simples "seja conciso":

1. **Limites de tamanho por nível** (lite, full, ultra), contados em linhas. Código ilustrativo
   conta; só fica de fora a correção ou o comando que o usuário precisa rodar. Modelos pequenos
   seguem um número melhor do que um adjetivo, e uma versão anterior que deixava todo código fora
   da conta gerou respostas mais longas, cheias de código de demonstração.
2. **Enchimento com nome para cortar**: listas de "causas comuns", seções de "boas práticas",
   tabelas comparando só duas opções, ofertas de ajuda no final. Foi ali que estava a maior parte
   dos tokens extras nos nossos pilotos.
3. **Exceções rígidas** que passam por cima do limite: explicações de segurança, comandos
   destrutivos ou irreversíveis (o aviso fica mesmo quando o usuário pede "rápido"), procedimentos
   em ordem, tutoriais, texto que fica gravado (commits, docs) e qualquer código. O benchmark tem
   um caso para cada uma, menos o texto gravado.

## lean-tool-use

A primeira versão mandava o agente checar o tamanho do arquivo antes de ler, salvar a saída em
arquivo e depois buscar nele, e ainda levava um catálogo de comandos de 60 linhas. Num piloto com
o Claude Haiku, o braço com a skill usou *mais* tokens de entrada que a linha de base nos três
casos com ferramentas (por exemplo, de 36 mil para 83 mil no caso da suíte de testes). Dois motivos:

- Cada chamada de ferramenta reenvia a conversa inteira. "Cheque o tamanho primeiro" somava uma
  chamada, e uma chamada a mais numa conversa de 15 mil tokens custa mais do que a maioria das
  saídas que ela evita.
- O texto da skill também é reenviado em todo turno depois que ela carrega. Skill longa cobra
  pedágio em todo turno.

Por isso a versão publicada busca **menos chamadas, cada uma devolvendo pouco**:

```mermaid
flowchart TD
    A[Preciso de um fato do repo ou de um comando] --> B{Um comando só responde?}
    B -- sim --> C[Rode esse comando com flag silenciosa<br/>e filtro só de falhas]
    B -- não --> D{Mais de ~5 arquivos<br/>num repo desconhecido?}
    D -- sim --> E[Delegue a um subagente.<br/>Peça só citações path:linha]
    D -- não --> F[Junte as sondagens independentes<br/>numa chamada ou em chamadas paralelas]
    C --> G{Tamanho da saída desconhecido?}
    G -- sim --> H[Salve em arquivo, imprima o exit code<br/>e faça grep, tudo na mesma chamada]
    G -- não --> I[Leia o resultado]
    F --> J{Arquivo com mais de ~300 linhas,<br/>log, lockfile, minificado?}
    J -- sim --> K[grep -n, depois leia ~40 linhas<br/>em volta do achado, ou consulte com jq]
    J -- não --> L[Leia]
    H --> I
    K --> I
```

O catálogo de comandos (git, npm, pnpm, pytest, cargo, go, docker, kubectl, terraform e outros)
fica em `references/command-catalog.md`, que o agente só abre quando precisa de uma flag. O
benchmark não injeta esse arquivo.

Se o rtk estiver instalado (`command -v rtk`), a skill manda o agente preferir `rtk <comando>`,
que filtra a saída antes de o agente ver. A skill nunca instala nada.

### Quando não ajuda

Os hosts atuais já se protegem dos piores casos. O Claude Code se recusa a ler de uma vez um
arquivo acima do limite de tamanho e manda saídas de comando muito longas para um arquivo que o
agente pode pesquisar. Nesses casos um modelo capaz já foi bem econômico nas nossas rodadas, e o
próprio texto da skill vira custo extra. A skill ajuda mais com arquivos e saídas de tamanho
médio, que cabem nesses limites e acabam lidos inteiros. Veja em [benchmarks.pt-BR.md](benchmarks.pt-BR.md)
onde ajudou e onde não.

## context-audit

Um script Node (sem dependências, Node 18+) que só lê arquivos. Ele encontra o que cada host
carrega antes da primeira mensagem e estima os tokens.

O que ele lê, por host:

| Claude Code | OpenAI Codex |
|---|---|
| `~/.claude/CLAUDE.md`, depois `CLAUDE.md` e `CLAUDE.local.md` da raiz do disco até o projeto, mais `.claude/CLAUDE.md` | `~/.codex/AGENTS.md` (ou `AGENTS.override.md`) |
| `@imports` nesses arquivos, até quatro saltos | `AGENTS.md` / `AGENTS.override.md` da raiz do git até o projeto |
| `.claude/rules/**/*.md` (projeto e usuário); rules com `paths:` aparecem como sob demanda | skills em `~/.codex/skills`, `~/.agents/skills`, `.agents/skills` (nome e descrição) |
| memória automática: primeiras 200 linhas ou 25 KB de `~/.claude/projects/<projeto>/memory/MEMORY.md` | nomes de servidores MCP em `~/.codex/config.toml` |
| descrições de skills, comandos e subagentes: usuário, projeto e plugins ativos | |
| nomes de servidores MCP em `.mcp.json` e `~/.claude.json` | |

Essas regras vêm da documentação do Claude Code sobre memória, skills, subagentes e MCP, e da
documentação do Codex sobre AGENTS.md, na versão de 2026-12-01.

### O limite da lista de skills

O Claude Code mantém a lista de skills perto de 1% da janela de contexto. Acima disso ele guarda
os nomes mas descarta descrições, começando pelas skills menos usadas. A auditoria modela isso:
linhas marcadas com `*` mostram o que a lista *pede*, e o total mostra o que carrega de fato. Num
setup com centenas de skills de plugins o custo real não é token, é disparo: skill sem descrição
quase nunca é escolhida.

### Estimativa de tokens

A regra popular é um token a cada quatro caracteres. Medimos contagens reais com a CLI do Claude
Code (`evals/calibrate-tokens.mjs`): rodamos `claude -p` sem ferramentas e com um prompt de sistema
de uma palavra, depois com o arquivo como prompt de sistema, e pegamos a diferença de tokens de
entrada reportada. Doze arquivos (regras em inglês, português e espanhol, um SKILL.md, uma tabela
em markdown, um índice de memória, uma lista de skills, JavaScript, Python, shell, YAML e um
lockfile) no Haiku, no Sonnet e no Opus.

- chars/4 subestimou todos os arquivos, de 11% a 56%. As razões reais foram de 1,75 caractere por
  token (lockfile JSON) a 3,55 (descrições de skills em inglês simples).
- Os três modelos deram as mesmas contagens, com diferença de até 2% entre si, em todos os arquivos.

O estimador conta duas coisas: sequências de até seis letras ASCII ("pedaços de palavra", 1,2
token cada) e marcas (grupos de dígitos, símbolos, quebras de linha, recuos, e caracteres não
ASCII contados em dobro; 1,15 token cada). Os dois pesos foram ajustados nos doze arquivos.

Números do Haiku; Sonnet e Opus diferem menos de meio ponto.

| | Erro mediano | Pior erro |
|---|---|---|
| chars/4, 12 arquivos de calibração | 39,5% abaixo | 56% abaixo |
| estimador do token-diet, 12 arquivos de calibração (ajustado neles) | 5,7% | 14,5% |
| estimador do token-diet, deixando um de fora nos 12 arquivos | 7,0% | 18,7% |
| chars/4, 10 arquivos separados | 34% abaixo | 43,5% abaixo |
| estimador do token-diet, 10 arquivos separados (docs, scripts, testes e JSON deste repo, medidos depois do ajuste) | 4,3% | 9,4% |

Números brutos: `evals/results/token-calibration.json` e `evals/results/token-holdout.json`. Os
testes unitários falham se o estimador se afastar mais de 16% da contagem medida em qualquer
arquivo de calibração.

### Exemplo de saída

Na fixture em `tests/fixtures/audit-sample` (`node tests/run-sample-audit.mjs`):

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

## Por que não há skill de compactação ou passagem de bastão

Duas fontes oferecem checkpoints de sessão e restauração depois da compactação. O Claude Code e o
Codex já compactam sozinhos, e uma nota de passagem só serve se a próxima sessão ler, o que soma
tokens de entrada. Não tivemos nenhum caso de benchmark em que uma skill dessas reduzisse tokens
de forma mensurável sem perder informação, então ela ficou de fora.

## Limitações

- As contagens da auditoria são estimativas. Definições de ferramentas MCP não são medidas; use
  `/context` no Claude Code para ver o número ao vivo.
- O limite da lista de skills é modelado a partir da documentação; a ordem real em que descrições
  são descartadas depende do seu histórico de uso, que o script não enxerga.
- Os benchmarks cobrem Claude Haiku e Sonnet pela CLI do Claude Code. As skills seguem o formato
  Agent Skills e carregam no OpenAI Codex, mas não fizemos benchmark do Codex nem de modelos GPT.
