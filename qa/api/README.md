# Inventário e testes da API

O [contrato funcional](../../docs/API.md) documenta autenticação, estado, anexos, Care, Vision, rede, Devices, Bloom, SUS e Insights. O Swagger local em `/api/docs/` fornece o inventário do servidor em execução. A composição de produção desabilita a interface de documentação. O [inventário por fonte](endpoints.csv) inclui rotas registradas em `backend/src`. Configurações e papéis condicionam a disponibilidade.

Reutilize `npm run test:integration` para os contratos reais Fastify + Prisma + PostgreSQL. O cenário usa `inject` para HTTP interno e cria contas sintéticas independentes. Os fluxos Cypress exercitam também navegador, proxy e serialização. Os contratos existentes e o Swagger cumprem a função de exploração que seria duplicada por uma coleção Postman.

A matriz cobre autenticação, escrita com origem correta, papéis, vínculos, revogação, isolamento, filtros, paginação, conflitos e anexos. Ausência de cobertura de um endpoint ou condição específica pede um caso adicional; o inventário não é uma alegação de cobertura integral.
