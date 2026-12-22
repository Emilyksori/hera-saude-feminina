# Execução e prontidão da release

**NOT EVALUATED** · 2026-12-21

Commit `3c326926f8f099cd93ea90e0e68c28ec585f349c` · Linux x86_64 · Node 24.19.0 · PostgreSQL 17 descartável

Nenhuma verificação executada terminou reprovada e os dois defeitos da rodada anterior foram encerrados. O caso crítico CT-PROD-SMOKE ficou incompleto, pois as telas autenticadas em produção dependem de uma conta demonstrativa autorizada. Pelo critério do Quality Gate, a evidência ainda não permite aprovação. A rodada anterior, no commit 9ba1ace, está em [histórico](historico/9ba1ace-RELATORIO_EXECUCAO.md).

## Método e escopo

Inventário de contratos e casos por risco, regressão existente e verificações complementares sobre dados sintéticos. Evidência por estágio e resultado por caso de catálogo. Cada caso representa uma verificação de requisito e pode abranger múltiplos testes atômicos. Os critérios, arquitetura e ferramentas estão no [plano](../planejamento/PLANO_DE_TESTES.md). [Riscos](../planejamento/MATRIZ_DE_RISCOS.md) · [Quality Gate](../planejamento/QUALITY_GATE.md)

## Métricas

- Execução 47/56 (83,9%). Planejados excluem 1 caso(s) fora de escopo.
- Aprovação 47/47 (100,0%). Denominador inclui apenas PASS e FAIL.
- Cobertura funcional observada 47/56 (83,9%). Numerador conta requisitos com veredito observável; planejados ficam fora do denominador.
- Automação 46/48 (95,8%). Denominador exclui casos manuais e fora do escopo.
- 47 aprovados, 0 reprovados, 4 bloqueados, 5 não executados, 0 ignorados, 1 não aplicáveis.
- Cobertura de código não medida. O projeto não instala o provedor Vitest de cobertura.

## Automação

- Build, lint, verificação de tipos, 132 verificações da suíte principal (8 servidor e calendário, 24 Devices e 100 Vitest) e 102 testes de integração aprovados.
- Cypress Electron: 2 smoke, 32 regressões, 3 fases, 1 compatibilidade e 1 fallback offline aprovados. A compatibilidade também passou em Firefox.
- Experience, Support, Devices e Bloom concluíram nos ambientes compatíveis. OCR aprovou cinco imagens em Chromium e as mesmas cinco em WebKit Linux.
- A primeira execução do Experience falhou porque o roteiro ainda esperava o rótulo antigo, descrito em BUG-HERA-002. A expectativa foi alinhada ao requisito e o roteiro completo passou no reteste.
- Playwright com Node 26.15.1 no contêiner e Node 24.19.0 na compilação e nas suítes principais.
- O workflow do GitHub Actions não foi disparado nesta rodada.

## Módulos

| Módulo | PASS | FAIL | BLOCKED | NOT RUN | SKIPPED | N/A |
| --- | --- | --- | --- | --- | --- | --- |
| Acessibilidade | 1 | 0 | 0 | 0 | 0 | 0 |
| Acompanhante | 1 | 0 | 0 | 1 | 0 | 0 |
| Autenticação | 2 | 0 | 0 | 1 | 0 | 0 |
| Bloom | 2 | 0 | 0 | 0 | 0 | 0 |
| Care | 2 | 0 | 0 | 0 | 0 | 0 |
| Ciclo | 1 | 0 | 0 | 1 | 0 | 0 |
| Climatério | 1 | 0 | 0 | 0 | 0 | 0 |
| Compatibilidade | 1 | 0 | 1 | 0 | 0 | 0 |
| Dashboard | 1 | 0 | 0 | 0 | 0 | 0 |
| Desempenho | 2 | 0 | 0 | 0 | 0 | 0 |
| Devices | 2 | 0 | 0 | 0 | 0 | 1 |
| Engenharia | 1 | 0 | 0 | 0 | 0 | 0 |
| Feelings | 1 | 0 | 0 | 0 | 0 | 0 |
| Gestação | 1 | 0 | 0 | 0 | 0 | 0 |
| HERA AI | 1 | 0 | 0 | 0 | 0 | 0 |
| HERA Alerta | 1 | 0 | 0 | 0 | 0 | 0 |
| Infraestrutura | 1 | 0 | 0 | 0 | 0 | 0 |
| Insights | 2 | 0 | 0 | 0 | 0 | 0 |
| Medicamentos | 1 | 0 | 0 | 0 | 0 | 0 |
| PWA | 1 | 0 | 0 | 0 | 0 | 0 |
| Perfil | 2 | 0 | 0 | 0 | 0 | 0 |
| Persistência | 1 | 0 | 0 | 0 | 0 | 0 |
| Produção | 1 | 0 | 2 | 0 | 0 | 0 |
| Pós-parto | 1 | 0 | 0 | 0 | 0 | 0 |
| Recuperação | 1 | 0 | 0 | 0 | 0 | 0 |
| Rede de apoio | 1 | 0 | 0 | 0 | 0 | 0 |
| Relatórios | 1 | 0 | 0 | 1 | 0 | 0 |
| Responsividade | 1 | 0 | 0 | 0 | 0 | 0 |
| SUS | 6 | 0 | 1 | 0 | 0 | 0 |
| Segurança | 2 | 0 | 0 | 0 | 0 | 0 |
| Segurança das informações | 1 | 0 | 0 | 1 | 0 | 0 |
| Vision | 3 | 0 | 0 | 0 | 0 | 0 |

## Suítes

| Suíte | PASS | FAIL | BLOCKED | NOT RUN | SKIPPED | N/A |
| --- | --- | --- | --- | --- | --- | --- |
| Accessibility | 5 | 0 | 1 | 0 | 0 | 0 |
| Compatibility | 5 | 0 | 4 | 0 | 0 | 0 |
| Exploratory | 1 | 0 | 0 | 5 | 0 | 0 |
| Functional | 27 | 0 | 0 | 4 | 0 | 1 |
| Integration | 13 | 0 | 0 | 0 | 0 | 0 |
| Performance | 2 | 0 | 0 | 0 | 0 | 0 |
| Regression | 15 | 0 | 0 | 0 | 0 | 0 |
| Sanity | 2 | 0 | 1 | 0 | 0 | 0 |
| Security | 11 | 0 | 0 | 0 | 0 | 0 |
| Smoke | 5 | 0 | 1 | 0 | 0 | 0 |

Um caso pode pertencer a mais de uma suíte. Os totais dessa tabela não devem ser somados.

## Segurança, privacidade e saúde

- Testes de autorização e origem no Fastify/Prisma confirmaram isolamento nos cenários exercitados.
- Amostra com conta autorizada, sem autorização e após revogação. Agregados de Insights foram verificados no limiar e sob revogação.
- npm audit registrou um advisory alto em mysql2, trazido pela CLI do Prisma. A HERA usa PostgreSQL pelo driver pg e não configura MySQL. Nenhum padrão de segredo foi encontrado na busca limitada à árvore versionada.
- O relato para a Ouvidoria e o calendário são gerados no navegador, com dados opcionais desmarcados por padrão.
- A saída opcional de IA foi testada com mocks e fallback. A simulação de alerta é local; OCR exige confirmação humana. Avaliações clínica, legal e adversarial ampla permanecem fora do escopo.

## Acessibilidade

- axe-core em 18 superfícies do Experience e nas telas de prazo, Ouvidoria e calendário, zero ocorrências das regras executadas. O roteiro cobriu teclado, foco, Essencial e movimento reduzido.
- 80 combinações de titular e 15 de acompanhante, com seis temas selecionáveis. Os pares amostrados não representam auditoria integral de contraste ou WCAG.
- O cartão destacado do Insights público foi medido em produção entre 5,18:1 e 12,96:1 nos seis temas.

## Compatibilidade

- Electron 138 · smoke, regressão e fallback offline.
- Firefox · entrada a 375 e 1920 px.
- Chromium 161 · Experience, Support, laboratórios, OCR e desempenho.
- WebKit Linux em contêiner · cinco entradas OCR. O host não tinha uma dependência ICU.
- Chrome e Edge de marca e Safari físico não executados.

## Desempenho

- Insights com 10.000 participantes sintéticas e 20 amostras após aquecimento: consulta mensal p50 19,14 ms, p95 25,2 ms; painel de seis meses p50 136,2 ms, p95 141,66 ms. Pico do processo 349,5 MiB.
- Entrada em Chromium, 390×844, cinco contextos novos em loopback. LCP 28–44 ms (p50 36 ms), CLS 0 na janela curta e cerca de 614.651 bytes codificados de recursos.
- Os ensaios compartilharam a máquina com outras suítes em paralelo, sem limitação de rede. INP, percentis de campo e carga em produção não foram medidos.

## Persistência e recuperação

- Releitura de registros e sessão após reinício da API local, com novo login. O PID foi registrado e o banco continuou ativo.
- Restauração de dump exclusivamente sintético em banco distinto dentro do PostgreSQL descartável. SHA-256, leitura integral, 12 migrations e conteúdo coincidentes.
- Restart do contêiner PostgreSQL com volume persistente, conexão intermitente ao banco e atualização de uma base antiga ficam pendentes.

## Produção

Leituras em https://herasaude.duckdns.org confirmaram TLS válido, redirecionamento HTTPS, CSP, nosniff, API, banco e 59 ativos iguais aos da versão avaliada. Swagger e API de demonstração não foram expostos na amostra. Nenhuma conta, escrita ou carga foi criada na VPS durante a rodada. Telas autenticadas e OCR publicados seguem bloqueados.

## Defeitos e riscos residuais

- BUG-HERA-001 · S2/P0 · O domínio solicitado não resolve na sonda de QA · CLOSED
- BUG-HERA-002 · S3/P2 · A segunda aba mantém o rótulo Ciclo ao selecionar outra fase · CLOSED
- BUG-HERA-003 · S4/P2 · Advisory alto em dependência transitiva da CLI do Prisma · CONFIRMED

- Casos de formulário de autenticação, estimativa de ciclo, guia de sugestão, documento longo e inspeção clínica contextual permanecem sem execução.
- Trate as três omissões do OCR de visores como limite da amostra sintética. A proporção observada não estima acurácia clínica.
- Testes que emulam tamanhos e motores não substituem teclado móvel, VoiceOver, zoom em dispositivo físico nem revisão completa de WCAG.
- Reinício do contêiner PostgreSQL, conexão intermitente ao banco e atualização de uma base antiga ficam pendentes.

[Coleção de casos](../casos-de-teste/CASOS_DE_TESTE.md) · [Matriz CSV](../requisitos/MATRIZ_DE_RASTREABILIDADE.csv) · [Registro de defeitos](../defeitos/DEFECT_LOG.md)

## Conclusão

Para concluir o parecer, execute CT-PROD-SMOKE com uma conta sintética autorizada em produção. Em seguida, priorize o calendário e a câmera no iPhone, os cinco casos ainda não executados e a atualização da dependência de BUG-HERA-003. O parecer é interno e não implica certificação normativa ou validação médica.
