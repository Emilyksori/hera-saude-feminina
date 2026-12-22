# Índice da rodada

A pasta ignorada `qa/evidencias/hera-quality-assurance/` está disponível no ambiente que executou a rodada. Arquivos de execução podem conter caminhos locais e dados exclusivamente sintéticos. Os relatórios versionados apresentam resultados resumidos. CI usa artefatos temporários de execução.

| Grupo | Referência local |
| --- | --- |
| Build, lint, tipos, Node/Vitest, integrações e auditoria | `rodada-2/automacao/` |
| Cypress e JUnit | `rodada-2/navegador/` |
| Interface, paletas e axe | `rodada-2/navegador/experience.log` e `rodada-2/navegador/experience-reteste/` |
| Tentativa anterior do Experience, com expectativa desatualizada | `rodada-2/navegador/experience-tentativa-1.log` |
| Axe de prazo, Ouvidoria e calendário | `rodada-2/navegador/sus-axe.log` |
| Rede, parâmetros de simulação e revogação | `rodada-2/navegador/support.log` |
| OCR Chromium e WebKit | `rodada-2/navegador/ocr-chromium.log` e `rodada-2/labs/navegador/ocr-webkit-retest.log` |
| Devices e Bloom isolados | `rodada-2/labs/navegador/` |
| Desempenho | `rodada-2/navegador/perf-insights.log` e `rodada-2/navegador/web-vitals.log` |
| Reinício e restauração | `rodada-2/infra/` e `rodada-2/navegador/{persistence-restart,restore}.log` |
| Produção, somente leitura | `rodada-2/producao/smoke.log` |

As evidências da rodada `9ba1ace` permanecem em `baseline/` e `lab-retest/`. O [relatório](historico/9ba1ace-RELATORIO_EXECUCAO.md) e o [resultado](historico/9ba1ace-resultado.json) daquela rodada ficam no histórico.

A release instalada na VPS usa o nome `3096192`. Ela corresponde ao commit `3c32692`, com os mesmos arquivos. O histórico foi reescrito depois da publicação apenas para ajustar mensagens de commit.
