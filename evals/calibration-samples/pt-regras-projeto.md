# Regras do projeto

## Stack
- API em Node 22 com Fastify e TypeScript em modo estrito.
- Banco Postgres 16 com Drizzle. As migrações ficam em `db/migrations`; nunca altere uma migração já aplicada.
- Testes com Vitest. Testes de integração sobem um banco descartável com Docker.

## Convenções
- Valide toda entrada na borda da rota com zod e responda 400 com a lista de problemas.
- Valores em dinheiro são inteiros em centavos. Não use ponto flutuante para preço ou total.
- Datas são gravadas em UTC e formatadas no fuso horário do usuário só na exibição.
- Mensagens de erro para o usuário ficam em português; logs e nomes de variáveis em inglês.
- Nenhuma credencial no código. Variáveis de ambiente são lidas em `src/config.ts` e validadas na inicialização.

## Comandos
- `npm run dev` sobe a API na porta 3333.
- `npm test` roda os testes de unidade; `npm run test:int` roda os de integração.
- `npm run db:reset` apaga e recria o banco local. Todos os dados locais são perdidos.

## Antes de abrir um PR
1. `npm run lint` e `npx tsc --noEmit` passam sem erro.
2. Todo comportamento novo tem um teste que falhava antes da mudança.
3. Nenhum dado de cliente aparece em log.
