# HERA Quality Assurance

Avaliação interna de release com dados exclusivamente sintéticos. O [relatório consolidado](relatorios/RELATORIO_EXECUCAO.md) apresenta o baseline, as métricas, o Quality Gate e as restrições. A [documentação anterior](docs/plano_de_testes.md) permanece disponível como histórico.

## Navegação

- [Plano](planejamento/PLANO_DE_TESTES.md), [riscos](planejamento/MATRIZ_DE_RISCOS.md) e [Quality Gate](planejamento/QUALITY_GATE.md).
- [Requisitos funcionais](requisitos/REQUISITOS_FUNCIONAIS.md), [não funcionais](requisitos/REQUISITOS_NAO_FUNCIONAIS.md) e [matriz CSV](requisitos/MATRIZ_DE_RASTREABILIDADE.csv).
- [Casos](casos-de-teste/CASOS_DE_TESTE.md), [suítes](suites/README.md), [API](api/README.md) e [defeitos](defeitos/DEFECT_LOG.md).

## Reproduzir

Use Node.js 24, Docker local e PostgreSQL 17. Confira a origem exata e use uma instância exclusiva com SMTP e IA remota desativados. Os testes usam Node Test Runner e Vitest, Fastify com PostgreSQL real, Cypress Electron para os fluxos principais e Playwright como cobertura complementar.

```sh
npm ci
npm run setup
npm run build
npm run lint
npm run typecheck
npm test
```

Em banco de integração isolado, configure `DATABASE_URL` e `HERA_TEST=1`, aplique `npm run migrate` e execute `npm run test:integration`. Para o navegador configure um segundo banco descartável `hera_experience_test`, migre e rode `npm run seed:demo` em ambiente de teste, seguindo o [guia de ambientes](../docs/TESTES.md). Instale os binários compatíveis se faltarem com `npx --no-install cypress install` e `npx --no-install playwright install chromium webkit`. Se desejar análise axe, defina `HERA_AXE_PATH` apontando para o bundle local.

```sh
bash qa/run-browser.sh qa/evidencias/hera-quality-assurance/minha-execucao
node qa/export-results.mjs
```

O runner browser admite `postgresql://postgres@127.0.0.1:<porta>/hera_experience_test` e valida a API em loopback. Use somente o banco descartável. Os testes com origem fixa de laboratório requerem as pilhas de Devices e Bloom descritas no [guia](../docs/TESTES.md).

## Resultados e apresentação

A pasta local `qa/evidencias/hera-quality-assurance/rodada-2/` contém logs, JUnit, capturas, PDFs de teste e evidência de restauração. O Git ignora os artefatos brutos. O [registro consolidado](relatorios/resultado.json) e o [índice de evidências](relatorios/EVIDENCIAS.md) guardam métricas e referências da rodada, sem credenciais, e é usado pelo dashboard e pelos exportadores. A CI anexa resultados sintéticos de teste por sete dias.

Para abrir o dashboard, execute na raiz:

```sh
node qa/serve-dashboard.mjs
```

Abra [HERA Quality Dashboard](http://127.0.0.1:8088/qa/dashboard/). A página é independente da aplicação de saúde.

## Homologação 1.0.0

[Relatório de homologação](homologacao/RELATORIO_HOMOLOGACAO.md) · [Matriz de aceitação](homologacao/TESTES_DE_ACEITACAO.csv) · [Termo para aprovação humana](homologacao/TERMO_DE_HOMOLOGACAO.md)
