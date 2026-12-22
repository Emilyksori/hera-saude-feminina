# Execução e prontidão da release

**REJECTED** · 2026-12-21

Commit `9ba1acedfce396fa1b67d71844ea6d7c10b4ba7a` · Linux x86_64 · Node 24.19.0 · PostgreSQL 17 descartável

O hostname de produção solicitado ficou indisponível na etapa obrigatória de smoke. Os resultados locais sustentam uma demonstração isolada com dados sintéticos. O parecer não libera publicação nesse hostname.

## Método e escopo

Inventário de contratos e casos por risco, regressão existente e verificações complementares sobre dados sintéticos. Evidência por estágio e resultado por caso de catálogo. Cada caso representa uma verificação de requisito e pode abranger múltiplos testes atômicos. Os critérios, arquitetura e ferramentas estão no [plano](../../planejamento/PLANO_DE_TESTES.md). [Riscos](../../planejamento/MATRIZ_DE_RISCOS.md) · [Quality Gate](../../planejamento/QUALITY_GATE.md)

## Métricas

- Execução 43/51 (84,3%). Planejados excluem 1 caso(s) fora de escopo.
- Aprovação 41/43 (95,3%). Denominador inclui apenas PASS e FAIL.
- Cobertura funcional observada 43/51 (84,3%). Numerador conta requisitos com veredito observável; planejados ficam fora do denominador.
- Automação 41/44 (93,2%). Denominador exclui casos manuais e fora do escopo.
- 41 aprovados, 2 reprovados, 3 bloqueados, 5 não executados, 0 ignorados, 1 não aplicáveis.
- Cobertura de código não medida. O projeto não instala o provedor Vitest de cobertura.

## Automação

- Build, lint, verificação de tipos, 126 verificações da suíte principal (3 servidor, 24 Devices e 99 Vitest) e 102 testes de integração aprovados.
- Cypress Electron: 2 smoke, 27 regressões e 1 fallback offline no reteste com specPattern explícito.
- Experience, Support, Devices e Bloom concluíram nos ambientes compatíveis. OCR aprovou cinco imagens em Chromium e as mesmas cinco em WebKit Linux.
- O GitHub Actions foi configurado para PR e disparo manual. A execução remota não foi disparada nesta rodada.
- Ambientes complementares Playwright Node 26.15.1 no contêiner e Node 24.19.0 na compilação e nas suítes principais.
- Cypress adicional de fases: 3 de 3 casos funcionais aprovados; a divergência de rótulo tem evidência e resultado próprios.
- Dashboard conferido em Chromium a 360, 390 e 1440 px, incluindo filtro FAIL e resposta 404 para arquivo de configuração.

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
| Perfil | 1 | 1 | 0 | 0 | 0 | 0 |
| Persistência | 1 | 0 | 0 | 0 | 0 | 0 |
| Produção | 0 | 1 | 2 | 0 | 0 | 0 |
| Pós-parto | 1 | 0 | 0 | 0 | 0 | 0 |
| Recuperação | 1 | 0 | 0 | 0 | 0 | 0 |
| Rede de apoio | 1 | 0 | 0 | 0 | 0 | 0 |
| Relatórios | 1 | 0 | 0 | 1 | 0 | 0 |
| Responsividade | 1 | 0 | 0 | 0 | 0 | 0 |
| SUS | 2 | 0 | 0 | 0 | 0 | 0 |
| Segurança | 2 | 0 | 0 | 0 | 0 | 0 |
| Segurança das informações | 1 | 0 | 0 | 1 | 0 | 0 |
| Vision | 3 | 0 | 0 | 0 | 0 | 0 |

## Suítes

| Suíte | PASS | FAIL | BLOCKED | NOT RUN | SKIPPED | N/A |
| --- | --- | --- | --- | --- | --- | --- |
| Accessibility | 5 | 0 | 1 | 0 | 0 | 0 |
| Compatibility | 5 | 0 | 3 | 0 | 0 | 0 |
| Exploratory | 0 | 1 | 0 | 5 | 0 | 0 |
| Functional | 22 | 1 | 0 | 4 | 0 | 1 |
| Integration | 13 | 0 | 0 | 0 | 0 | 0 |
| Performance | 2 | 0 | 0 | 0 | 0 | 0 |
| Regression | 11 | 0 | 0 | 0 | 0 | 0 |
| Sanity | 2 | 0 | 1 | 0 | 0 | 0 |
| Security | 11 | 0 | 0 | 0 | 0 | 0 |
| Smoke | 4 | 1 | 1 | 0 | 0 | 0 |

Um caso pode pertencer a mais de uma suíte. Os totais dessa tabela não devem ser somados.

## Segurança, privacidade e saúde

- Testes de autorização e origem no Fastify/Prisma confirmaram isolamento nos cenários exercitados. A cobertura de cabeçalhos foi ampliada para erros de leituras privadas.
- Amostra com conta autorizada, sem autorização e após revogação. Agregados de Insights foram verificados no limiar e sob revogação.
- Zero avisos no npm audit da data e nenhum padrão de segredo encontrado na busca limitada à árvore versionada. Revisão estática de CSP/headers, sem teste invasivo.
- A saída opcional de IA foi testada com mocks e fallback. A simulação de alerta é local; OCR exige confirmação humana. Avaliações clínica, legal e adversarial ampla permanecem fora do escopo.

## Acessibilidade

- axe-core 4.14.1 em 18 superfícies do Experience, zero ocorrências das regras executadas. O roteiro cobriu teclado, foco, Essencial e movimento reduzido.
- Seis temas selecionáveis observados: Eclipse, Amora, Aurora, Pérola, Íris e Terracota. IDs antigos são mapeados. Os pares amostrados não representam auditoria integral de contraste ou WCAG.

## Compatibilidade

- Electron 138 · smoke, regressão e fallback offline.
- Firefox · entrada a 375 e 1920 px.
- Chromium 161 · Experience, Support, laboratórios, OCR e desempenho.
- WebKit Linux em contêiner · cinco entradas OCR. O host não tinha uma dependência ICU.
- Chrome e Edge de marca e Safari físico não executados.

## Desempenho

- Insights com 10.000 participantes sintéticas, semente 707, 20 amostras após aquecimento. Consulta mensal p50 21,36 ms / p95 26,59 ms. Painel p50 139,34 ms / p95 145,85 ms. Pico do processo 351,7 MiB.
- Entrada em Chromium, 390×844, cinco contextos novos em loopback. LCP 24–48 ms (p50 36 ms), CLS 0 na janela curta, carga p50 37,9 ms e 595.697 bytes codificados de recursos. Long tasks excedentes ficaram em 0 ms na janela observada.
- Os ensaios compartilharam a máquina Linux de 16 CPUs lógicas e cerca de 15 GiB de RAM, sem limitação de rede. INP, TBT do Lighthouse, percentis de campo e carga em produção não foram medidos.

## Persistência e recuperação

- Releitura de registros e sessão após reinício da API local, com novo login. O PID foi registrado e o banco continuou ativo.
- Restauração de dump exclusivamente sintético em banco distinto dentro do PostgreSQL descartável. SHA-256, leitura integral, 12 migrations e conteúdo coincidentes.
- Restart do contêiner PostgreSQL com volume persistente, conexão intermitente ao banco e atualização de uma base antiga ficam pendentes.

## Produção

A leitura de https://herasaude.tech/healthz retornou falha de resolução DNS no ambiente de QA (curl 6, HTTP 000). Nenhum acesso autenticado, escrita, carga ou alteração da VPS foi realizado. Disponibilidade, TLS, fluxos autenticados e OCR publicados ficaram bloqueados após a sonda de DNS.

## Defeitos e riscos residuais

- BUG-HERA-001 · S2/P0 · O domínio solicitado não resolve na sonda de QA · CONFIRMED
- BUG-HERA-002 · S3/P2 · A segunda aba mantém o rótulo Ciclo ao selecionar outra fase · CONFIRMED

- A implementação foi inventariada por requisitos agrupados. Casos de inspeção clínica contextual, campos de autenticação no navegador, guia de sugestão, documento longo e uso físico permanecem abertos para execução.
- Trate as três omissões do OCR de visores como limite da amostra sintética. A proporção observada não estima acurácia clínica, e produção segue sem reteste.
- Testes de acessibilidade emulando tamanhos e motores não substituem teclado móvel, VoiceOver, zoom em dispositivo físico nem revisão completa de WCAG.
- A primeira tentativa dos laboratórios fora da origem fixa, a seleção incorreta do spec offline e a escrita indevida de visores gerados em fixtures foram incidentes da infraestrutura; os retestes correspondentes estão preservados.

[Coleção de casos](../../casos-de-teste/CASOS_DE_TESTE.md) · [Matriz CSV](../../requisitos/MATRIZ_DE_RASTREABILIDADE.csv) · [Registro de defeitos](../../defeitos/DEFECT_LOG.md)

## Conclusão

A próxima avaliação deve resolver o endereço publicado e retestar o OCR nesse alvo sob autorização controlada. Priorize leitura assistiva e câmera em aparelho físico, revisão de relatórios extensos e o rótulo da fase na barra. O parecer é interno e não implica certificação normativa ou validação médica.
