# Índice da rodada

A pasta ignorada `qa/evidencias/hera-quality-assurance/` está disponível no ambiente que executou a rodada. Arquivos de execução podem conter caminhos locais e dados exclusivamente sintéticos. Os relatórios versionados apresentam resultados resumidos. CI usa artefatos temporários de execução.

| Grupo | Referência local |
| --- | --- |
| Build, lint, tipos, Node/Vitest, integrações e auditoria | `baseline/automacao/` |
| Cypress, JUnit, falhas e PDFs gerados | `baseline/navegador/` |
| Interface, paletas e axe | `baseline/navegador/experience.log` e `baseline/navegador/experience/` |
| Rede, parâmetros de simulação e revogação | `baseline/navegador/support.log` |
| OCR Chromium e reteste WebKit | `baseline/navegador/ocr-chromium.log` e `baseline/navegador/ocr-webkit-retest.log` |
| Devices isolado, visores e medidas | `lab-retest/navegador/devices-lab.log` e `lab-retest/navegador/devices-lab/` |
| Bloom isolado | `baseline/navegador/bloom-lab.log` |
| Desempenho | `baseline/navegador/perf-insights.log` e `baseline/navegador/web-vitals.log` |
| Migrations, reinício e restauração | `baseline/infra/` e `baseline/navegador/{persistence-restart,restore}.log` |
| Disponibilidade em produção | `baseline/producao/health.log` |

Amostras representativas para revisão visual: login a 390 px e galeria em `experience/`, estado de apoio após revogação em `support/`, posição preservada em `bloom-lab/persistencia.png` e os arquivos de falha do JUnit correspondente. O manifesto do dump registra o checksum anterior à limpeza do arquivo temporário.

O reteste do dashboard está em `baseline/navegador/dashboard-retest.log`.
