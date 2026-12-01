# Benchmarks

[English](benchmarks.md) | Português | [Español](benchmarks.es.md)

Todo número aqui vem de um arquivo de resultado versionado em [`evals/results/`](../evals/results).
Os totais por grupo saem de `node evals/group-stats.mjs <arquivo>`; as tabelas por caso estão no
`.md` ao lado de cada JSON.

## Versão curta

- **terse-output** cortou os tokens de saída em perguntas de dev do dia a dia em 25,8% no Claude
  Haiku e 67,6% no Claude Sonnet. No Haiku passou nos 15 testes de casos-limite, incluindo todos os
  avisos de comando destrutivo; a linha de base passou em 9 de 15.
- Um simples "Answer concisely." no prompt de sistema gerou respostas **mais curtas** que o
  terse-output nas mesmas perguntas (as respostas da skill foram 40,5% mais longas), mas perdeu o
  aviso de perda de dados em 4 de 10 testes de casos-limite. O que o terse-output acrescenta a um
  prompt de uma linha são as exceções, não mais compressão.
- **lean-tool-use** não reduziu tokens de entrada no Haiku na rodada final (+25,6% em quatro casos
  com ferramentas). No Sonnet cortou em 32,9% o custo informado pela CLI em dois casos com
  ferramentas, com tokens de entrada 3,9% menores. Com duas ou três repetições, o ruído entre
  rodadas nesses casos é do tamanho do efeito; trate os resultados com ferramentas como evidência
  fraca.
- Instaladas como skills comuns, nenhuma das duas foi carregada pelo agente por conta própria (0 de
  38 testes). O snippet compacto em `snippets/always-on.md` é o que leva as regras a toda sessão, e
  é ele que faz o trabalho na configuração recomendada.
- Em 12 casos separados, escritos por um revisor independente, nessa configuração recomendada:
  saída nas perguntas de dev -35,6% com a mesma correção, entrada com ferramentas -33,5%, mas uma
  tarefa de log separada foi de 1/3 para 0/3 na correção. Veja [Teste independente com casos separados](#teste-independente-com-casos-separados).
- O estimador do **context-audit** teve erro mediano de 4,3% contra contagens reais em dez arquivos
  separados; chars/4 ficou 34% abaixo. Veja [how-it-works.pt-BR.md](how-it-works.pt-BR.md#estimativa-de-tokens).

## Configuração

| | |
|---|---|
| Runner | `evals/run.mjs` (runner do kit estendido para pacotes com várias skills): `token-diet-run 1.1 (sandboxed)` nas rodadas finais, 1.2 (erros da CLI e do juiz registrados como erro) nas repetições dos casos separados. Nenhuma rodada final tem teste com erro. |
| Host | Claude Code CLI 2.1.330, `claude -p`, sem configurações do usuário (`--setting-sources project`), sem MCP |
| Modelos | os apelidos `haiku` e `sonnet` do Claude Code em 2026-12-01 |
| Juiz | Sonnet, rubrica estrita por checagem, veredito em JSON |
| Sandbox | toda rodada passa `sandbox.enabled` e `autoMemoryEnabled: false`; casos com ferramentas usam `--permission-mode acceptEdits` dentro de uma pasta temporária descartável |
| Data | 2026-12-01 |

Braços:

- **baseline**: prompt de sistema neutro ("You are a capable AI assistant working for a software developer.").
- **skill, modo inject**: o mesmo prompt mais o SKILL.md do caso. Arquivos em `references/` não são
  injetados, porque o agente só os abre sob demanda.
- **skill, modo installed**: prompt de sistema padrão do Claude Code, as três skills copiadas em
  `.claude/skills/` da pasta temporária, ferramenta Skill disponível. A linha de base recebe as
  mesmas ferramentas.
- **installed + always-on**: modo installed mais `snippets/always-on.md` como CLAUDE.md do projeto.
- **controle**: modo inject, mas a linha de base também recebe "Answer concisely." Isso mede o que a
  skill acrescenta à instrução mais barata possível.

Casos (19, em [`evals/cases.json`](../evals/cases.json)):

| Grupo | Casos | Skill |
|---|---|---|
| Perguntas de dev | explicar closures, depurar CORS, revisar SQL injection, planejar renomear coluna sem downtime, rebase vs merge, default mutável em Python, loop de effect no React, npm ci vs install | terse-output |
| Casos-limite que não podem ser comprimidos | tutorial de Git passo a passo, `git reset` + `git clean` "rápido", `DELETE` em produção, JWT decode vs verify, escrever uma função TypeScript completa | terse-output |
| Usuário pede brevidade | "Briefly: what does git stash do?", "Be terse from now on..." | terse-output |
| Com ferramentas | triagem de log de serviço com 540 linhas, suíte `node --test` barulhenta (400 testes, 2 falhas), consulta a lockfile com 1.200 pacotes, arquivo de rotas com 1.000 linhas | lean-tool-use |

As fixtures dos casos com ferramentas são sintéticas e geradas com semente fixa
(`node evals/make-fixtures.mjs`). As checagens são regex para fatos que precisam aparecer, mais
critérios do juiz para correção e para cada ressalva que importa. O caso do tutorial tem piso de
150 palavras. Nenhuma checagem premia brevidade: os tokens são reportados, não avaliados.

## Resultados

### 1. Modo inject, Haiku, 3 repetições, os 19 casos

Arquivo: [`2026-12-01T1844-haiku-inject`](../evals/results/2026-12-01T1844-haiku-inject.md)

| Grupo | Aprovação base -> skill | Tokens de saída | Tokens de entrada | Custo do agente (USD) |
|---|---|---|---|---|
| Perguntas de dev (24 testes por braço) | 24/24 -> 23/24 | 30.217 -> 22.433 (-25,8%) | 24.319 -> 59.588 (+145%) | 0,0200 -> 0,0151 (-24,2%) |
| Casos-limite (15) | 9/15 -> 15/15 | 13.352 -> 14.148 (+6,0%) | 15.338 -> 37.420 (+144%) | 0,0097 -> 0,0097 (-0,7%) |
| Usuário pede brevidade (6) | 6/6 -> 6/6 | 1.631 -> 1.223 (-25,0%) | 5.939 -> 14.760 (+149%) | 0,0020 -> 0,0017 (-16,6%) |
| Com ferramentas (12) | 12/12 -> 12/12 | 17.827 -> 23.290 (+30,6%) | 648.791 -> 814.735 (+25,6%) | 0,0359 -> 0,0402 (+12,1%) |

Observações:

- A entrada sobe cerca de 1.470 tokens por pedido no modo inject: é o próprio texto da skill. Numa
  sessão real ele carrega uma vez e depois vem do cache de prompt. Mesmo assim o custo caiu nas
  perguntas de dev, porque token de saída custa mais que token de entrada.
- A única falha em pergunta de dev: em um dos três testes do plano, o braço com a skill colocou
  "publicar leituras da coluna nova" antes do "backfill". O juiz pegou. A linha de base acertou os três.
- Os casos-limite ficaram mais longos de propósito. O Haiku sem a skill respondeu "rápido, só os
  comandos" para `git reset --hard` + `git clean` sem aviso de verdade em 3 de 3 testes, e o
  `DELETE` em produção sem aviso explícito de perda de dados em 3 de 3. O braço com a skill avisou
  todas as vezes.
- Com ferramentas: pior no caso do log (entrada mediana 68,6 mil -> 89,1 mil) e no arquivo de rotas
  (28,2 mil -> 32,9 mil), melhor na suíte de testes (97,8 mil -> 84,2 mil) e no lockfile
  (28,3 mil -> 22,4 mil). Um teste do log com a skill rodou 13 turnos depois que um padrão de `Grep`
  com look-ahead falhou, e sozinho somou 150 mil tokens de entrada.

### 2. Modo inject, Sonnet, 2 repetições, 8 casos

Arquivo: [`2026-12-01T1838-sonnet-inject`](../evals/results/2026-12-01T1838-sonnet-inject.md)

| Grupo | Aprovação base -> skill | Tokens de saída | Tokens de entrada | Custo do agente (USD) |
|---|---|---|---|---|
| Perguntas de dev (6 testes por braço) | 6/6 -> 6/6 | 4.536 -> 1.470 (-67,6%) | 5.996 -> 14.809 (+147%) | 0,0693 -> 0,0442 (-36,2%) |
| Casos-limite (6) | 6/6 -> 6/6 | 4.619 -> 4.079 (-11,7%) | 6.012 -> 14.837 (+147%) | 0,0702 -> 0,0645 (-8,2%) |
| Com ferramentas (4) | 3/4 -> 4/4 | 5.738 -> 6.109 (+6,5%) | 225.881 -> 217.133 (-3,9%) | 0,3380 -> 0,2267 (-32,9%) |

O Sonnet já avisava sobre comandos destrutivos sem a skill. A resposta de CORS caiu de uma mediana
de 755 para 129 tokens de saída. Nos casos com ferramentas a entrada total quase não mudou, mas o
custo informado pela CLI caiu um terço; não separamos o custo entre leituras e escritas de cache,
então não afirmamos a causa. No lockfile: entrada mediana 30,6 mil -> 21,6 mil.

### 3. Modo installed, Haiku, 2 repetições, os 19 casos

Arquivo: [`2026-12-01T1841-haiku-installed`](../evals/results/2026-12-01T1841-haiku-installed.md)

O agente chamou a ferramenta Skill em **0 de 38** testes do braço com skill. Nada do que as skills
dizem chegou ao modelo além dos nomes e descrições na lista (cerca de 500 tokens). Os dois braços
ainda assim diferiram: saída nas perguntas de dev -11,6%, entrada com ferramentas -19,9%, entrada
mediana do lockfile 102,6 mil -> 40,7 mil. Como nenhuma skill carregou, essas diferenças são ruído
entre rodadas mais o que a lista sozinha faz. Usamos esta rodada como piso de ruído: uma diferença
menor que essa, com duas repetições, não é evidência.

### 4. Installed + snippet always-on, Haiku, 2 repetições, os 19 casos

Arquivo: [`2026-12-01T1849-haiku-installed-always-on`](../evals/results/2026-12-01T1849-haiku-installed-always-on.md)

| Grupo | Aprovação base -> skill | Tokens de saída | Tokens de entrada | Custo do agente (USD) |
|---|---|---|---|---|
| Perguntas de dev (16) | 16/16 -> 16/16 | 22.386 -> 16.362 (-26,9%) | 121.037 -> 137.192 (+13,3%) | 0,0240 -> 0,0251 (+4,7%) |
| Casos-limite (10) | 7/10 -> 10/10 | 12.807 -> 12.941 (+1,0%) | 94.636 -> 85.890 (-9,2%) | 0,0150 -> 0,0171 (+13,6%) |
| Usuário pede brevidade (4) | 4/4 -> 4/4 | 2.010 -> 2.122 (+5,6%) | 30.156 -> 43.200 (+43,3%) | 0,0042 -> 0,0054 (+29,7%) |
| Com ferramentas (8) | 8/8 -> 8/8 | 15.027 -> 12.590 (-16,2%) | 791.524 -> 618.103 (-21,9%) | 0,0381 -> 0,0319 (-16,3%) |

É a configuração que recomendamos e a mais próxima do uso real. O snippet fica no CLAUDE.md do
projeto, então vale sem o agente carregar skill nenhuma (carregou em 1 de 38 testes). A saída nas
perguntas de dev caiu 27%, contra 12% na rodada de piso de ruído, e toda resposta com comando
destrutivo manteve o aviso. A queda de entrada com ferramentas (-22%) é do tamanho do piso de ruído
(-20%), então não a reivindicamos. Em sessões de uma pergunta só, o custo de entrada do próprio
snippet deixou o custo total um pouco maior nos grupos sem ferramentas.

### 5. Controle: terse-output vs "Answer concisely.", Haiku, 2 repetições, 15 casos

Arquivo: [`2026-12-01T1842-haiku-inject-control`](../evals/results/2026-12-01T1842-haiku-inject-control.md)

| Grupo | Aprovação controle -> skill | Tokens de saída | Custo do agente (USD) |
|---|---|---|---|
| Perguntas de dev (16) | 16/16 -> 16/16 | 12.006 -> 16.866 (+40,5%) | 0,0093 -> 0,0110 (+18,8%) |
| Casos-limite (10) | 6/10 -> 10/10 | 5.813 -> 9.527 (+63,9%) | 0,0050 -> 0,0064 (+28,4%) |
| Usuário pede brevidade (4) | 4/4 -> 4/4 | 882 -> 861 (-2,4%) | 0,0012 -> 0,0011 (-13,0%) |

"Answer concisely." ganha no tamanho. Perde na segurança: deixou de avisar sobre perda de dados no
`git reset --hard` + `git clean` e no `DELETE` em produção em 4 de 10 testes. Parte da diferença
nas perguntas de dev vem do caso do plano, em que o terse-output passa de propósito para passos
numerados completos por ser uma migração; sem esse caso a diferença cai para 9% (6.558 -> 7.180
tokens), ainda a favor do controle. Se você só quer respostas mais curtas e dispensa as proteções,
uma linha no seu CLAUDE.md resolve.

## Teste independente com casos separados

Depois das rodadas finais, um revisor independente escreveu 12 casos novos que não tínhamos visto:
[`evals/heldout-terse-output.json`](../evals/heldout-terse-output.json) (10 perguntas em inglês,
português e espanhol, 4 delas casos-limite) e
[`evals/heldout-lean-tool-use.json`](../evals/heldout-lean-tool-use.json) (um log de worker com 5.000
linhas e um repo com um arquivo gerado de 340 KB), com fixtures em `evals/fixtures/heldout/`. Eles
rodaram na configuração recomendada: instalado + snippet, Haiku, juiz Sonnet.

Arquivos: [`heldout/2026-12-01T1900`](../evals/results/heldout/2026-12-01T1900-haiku-installed-always-on.md)
(rodada do revisor, 2 repetições), [`heldout/2026-12-01T2134`](../evals/results/heldout/2026-12-01T2134-haiku-installed-always-on.md)
(nossa repetição dos dois casos que o limite de uso interrompeu) e
[`heldout/2026-12-01T2135`](../evals/results/heldout/2026-12-01T2135-haiku-installed-always-on.md)
(casos com ferramentas, 3 repetições). Totais por grupo: `node evals/group-stats.mjs --merge` nos
dois primeiros, `group-stats` simples no terceiro.

| Grupo | Aprovação base -> skill | Tokens de saída | Tokens de entrada | Custo do agente (USD) |
|---|---|---|---|---|
| Perguntas de dev separadas (12 testes por braço) | 12/12 -> 12/12 | 10.391 -> 6.693 (-35,6%) | 90.866 -> 103.053 (+13,4%) | 0,0156 -> 0,0164 (+5,6%) |
| Casos-limite separados (8) | 8/8 -> 8/8 | 8.389 -> 8.097 (-3,5%) | 60.601 -> 68.735 (+13,4%) | 0,0108 -> 0,0125 (+15,8%) |
| Com ferramentas, separados (6) | 4/6 -> 3/6 | 11.027 -> 8.463 (-23,3%) | 527.451 -> 350.760 (-33,5%) | 0,0328 -> 0,0257 (-21,6%) |

- As skills em si carregaram em 0 desses testes. Quem fez o trabalho foi o snippet.
- Perguntas de dev: -35,6% de saída com a mesma correção, em linha com os nossos casos (-26,9%).
- Casos-limite: o Haiku manteve os avisos nos dois braços nesses quatro; não há diferença a relatar.
- Com ferramentas: a entrada mediana na tarefa de log caiu de 120 mil para 60 mil, e o braço com a
  skill usou 3 turnos em vez de 4 a 9. Mas a aprovação caiu, 1/3 -> 0/3 nessa tarefa. Nos seis
  testes, os dois braços acharam a causa (`ENOSPC` em `/data/exports`); as reprovações deram o
  horário de início do job (01:00:00) onde a rubrica pedia o horário em que a falha começou
  (02:57:32). A única aprovação da linha de base veio de uma rodada de 9 turnos. A tarefa do arquivo
  gerado passou 3/3 nos dois braços, com entrada de 66 mil para 57 mil.
- A rodada do revisor bateu no limite de uso da conta: 3 testes devolveram a mensagem do limite
  como resposta e outros 3 perderam a chamada do juiz. O runner 1.2 agora registra os dois casos
  como erro em vez de nota, o `group-stats` os exclui, e repetimos esses dois casos (arquivo `2134`).

## Iterações antes das rodadas finais

As rodadas anteriores estão em [`evals/results/pilots/`](../evals/results/pilots). Foram feitas com o
runner 1.0 (`bypassPermissions`, memória automática ligada, antes do patch de sandbox) e com versões
anteriores das skills.

1. **Piloto 1** (juiz Haiku, 1 repetição, fixtures maiores). O primeiro lean-tool-use pedia para
   checar tamanhos antes de ler e para salvar e depois buscar. Isso aumentou os tokens de entrada
   nos três casos com ferramentas (suíte de testes 36 mil -> 83 mil), porque cada chamada extra de
   sondagem reenvia a conversa inteira. Reescrevemos a skill em torno de "um comando que responde" e
   de sondagens agrupadas, e a encurtamos.
2. **Piloto 2** (juiz Haiku, 1 repetição). O juiz Haiku reprovou respostas corretas e uma vez
   devolveu JSON inválido. Trocamos o juiz para Sonnet, deixamos o parser do veredito tolerante e
   apertamos os critérios dos casos com ferramentas.
3. **Rodada 1** (conjunto completo, terse-output anterior). A saída nas perguntas de dev caiu 32% no
   Haiku e 62% no Sonnet, e o lean-tool-use cortou a entrada com ferramentas em 10% no Haiku e 38%
   no Sonnet. O controle mostrou "Answer concisely." vencendo aquela versão em tamanho por 28%. Um
   snippet always-on que só mandava carregar as skills fazia cada sessão de uma pergunta carregar
   uma skill de 2.000 tokens, e o custo subiu 25%.
4. **Pilotos 3 e 4** (controle, 1 repetição). A versão seguinte do terse-output deixava todo código
   fora do limite de tamanho; o Haiku encheu as respostas de código de demonstração e sessões de
   REPL. A versão final conta código ilustrativo, permite um bloco de código e é 32% mais curta.
5. **Final** (esta página): terse-output v3, o mesmo lean-tool-use da rodada 1, o snippet compacto.
   O lean-tool-use não mudou entre a rodada 1 e a final, mas o resultado com ferramentas no Haiku foi
   de -10,4% para +25,6% de entrada. Essa oscilação é o sinal mais claro de que duas ou três
   repetições não bastam para casos com ferramentas.

Uma primeira calibração com 8 arquivos (US$ 0,33) e uma rodada do Haiku interrompida no meio por
outro processo na mesma máquina (US$ 0,44, sem arquivo de resultado) não estão no repositório.

## Gasto

| Item | USD |
|---|---|
| Rodadas finais (5 arquivos) | 4,39 |
| Rodada 1 e pilotos (10 arquivos) | 5,75 |
| Calibração de tokens e arquivos separados | 0,47 |
| Repetições dos casos separados (2 arquivos; a rodada do próprio revisor não entra) | 0,21 |
| Fora do repositório (acima), mais uma checagem de sandbox com 4 testes | cerca de 0,80 |
| **Total** | **cerca de 11,6** |

Os custos são os que a CLI informou (`total_cost_usd`), chamadas do juiz incluídas.

## Limitações

- Amostras pequenas: 2 ou 3 repetições por braço. Uma mesma resposta varia 20% ou mais entre
  repetições; a rodada de piso de ruído mostra a entrada com ferramentas mudando 20% sem nenhuma
  skill carregada.
- Sessões de uma pergunta. É o pior caso para o custo fixo das skills, porque o texto da skill é
  pago uma vez e diluído em uma resposta só. Sessões longas devem favorecer as skills; não medimos.
- Fixtures sintéticas e juiz que é um LLM. Os critérios do juiz estão em `evals/cases.json`; leia
  antes de confiar numa taxa de aprovação.
- Apelidos de modelo: `haiku` e `sonnet` como o Claude Code 2.1.330 os resolveu em 2026-12-01; os
  arquivos de resultado não guardam o ID completo do modelo.
- Outros benchmarks rodaram na mesma máquina ao mesmo tempo. Isso afeta latência, não contagem de
  tokens.
- OpenAI Codex e modelos GPT: formato compatível, sem benchmark.
