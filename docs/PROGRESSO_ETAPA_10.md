# Etapa 10 · Support e Alerta

Base local `feature/fullstack-implementation` em `1a1fe6f`. Sem operações na VPS. Trabalho na árvore permanente.

## Auditoria e salvaguarda

- Lidos AGENTS, README, guia de operação, TESTES e referências de API e QA. Support já tem relação única por par, estado, versão, prazo por pedido, auditoria e resposta única. O cliente buscava todas as relações a cada 10 s apenas nas telas de apoio. A seleção implícita da primeira pessoa é inadequada para múltiplos contextos.
- Reutilizar sessão e propriedade do Fastify, Prisma, cadastro e perfil, consentimento independente de Insights, agenda SusStep, HERA Barreiras, registros manuais, catálogo de presentes, quatro paletas, scripts clássicos e ilustrações. Sem mudanças no Bloom. Não há sensor integrado ou push. Não usar OCR como leitura atual.
- Antes de qualquer migration, dump custom privado de hera-postgres-1, banco hera local, com oito migrations concluídas. Leitura completa por pg_restore, inventário de 118 linhas e SHA-256 aprovados. Pasta .local-backups/antes-etapa10-20261219T225642 fora do Git e contexto Docker. Nenhum dado desse dump será usado nos testes.
- Próximo passo após a auditoria foi a migration incremental e o contrato de rede. Validar primeiro em banco isolado.

## 10A–C · Estrutura

- Atualizados package.json e lockfile para QR sem serviço externo e testes de navegador. npm ci e setup concluídos. Prisma format e generate concluídos.
- Schema e migration 202612190009_support estendem Support e User e adicionam códigos, itens, entregas individuais, notificações e simulações separadas. Sem DROP. As nove migrations passaram em hera10_test e hera10_browser_test, no PostgreSQL 17 isolado. Desenvolvimento ainda sem migration nesta subetapa.
- Próximo passo foi implementar as rotas protegidas e o motor demonstrativo.

## 10A–C, 10F–Q · Servidor

- Contratos Zod e OpenAPI local, network.ts, network-items.ts, network-policy.ts e network-training.ts. Código aleatório com hash, QR local, aceite, aprovação pela titular, prazos, escopos por destinatário e geração de vínculo. Transações serializáveis, projeção de campos, recibos individuais, eventos e notificações. O contrato antigo só aceita pares fora da nova gestão.
- training.ts recebe leituras tipadas. Os cenários são fechados, em tabela própria e sob consentimento bilateral temporário. compose.training.yaml exige demonstração fora de produção. Nenhum dispositivo real é inferido. Typecheck inicial aprovado.
- Próximo passo foi integrar as telas e exercitar privacidade e concorrência em PostgreSQL.

## 10D–S · Cliente local

- public/network.js, network.css e support-guide.js integrados em ordem clássica. Entrada na home, pessoa acompanhada, abas, revisão de escopos, convites, check-in, respostas individuais, agenda, fichas, preferências, cápsulas, central e simulação. A jornada oferece ações por etapa e Barreiras apenas propõe criar o pedido após transporte ou cuidados com crianças. A medição de energia é informada manualmente.
- Fontes da SBD, Ministério da Saúde, Bahia, Ministério das Mulheres e legislação consultadas em 19/12. Nenhuma chamada automática. Geolocalização temporária adiada. Próximo ponto foi validação com banco e navegador isolados.

## 10T e primeira regressão

- Dump conferido novamente antes de migrar o desenvolvimento. Migration 009 aplicada com as oito anteriores íntegras. Containers web e API locais recompostos com compose.training.yaml, /api/health/db saudável em 3000.
- backend/tests/training.test.ts e network.test.ts ligados aos scripts npm. Primeira integração aprovada em 42 casos. Cypress original em 3300 passou nos 28 casos, mais offline 1/1. O teste de persistência confirmou sessão, jornada e autorizações após reinício exclusivo de hera10-postgres-test.
- Revisão em network*.ts e network.js restringiu o carregamento do fluxo antigo, ocultou reservas da prévia, cuidou de autorias de cápsulas e retirou entregas antigas da edição. Próximo ponto é validar novamente com duas sessões e registrar evidências.

## Retomada em 20/12 · 10O, 10S e 10V

- O primeiro roteiro scripts/support-e2e.mjs em Chromium confirmou check-in, Barreiras, cápsula, alerta bilateral, reconexão, retirada da glicose e revogação. A regressão anterior com Ollama local passou também no caso real de três modalidades. Reinício da sessão local preservou os arquivos e o volume de QA.
- Conferidos novamente a branch, HEAD, SHA-256 do dump e inventário, nove migrations no desenvolvimento, saúde da porta 3000. Reativado o PostgreSQL isolado e recomposto somente o ambiente temporário de testes. Setup preservou .env, build e 96 testes locais passaram.
- Corrigidos contraste bordô, navegação fixa, ordem do painel, mensagens dos cenários, isolamento do fluxo pontual e resumo de assistência fora da rede. Arquivos envolvidos em public/network.*, backend/src/network*.ts e openapi.ts. Roteiro de dois navegadores ampliado para pedido manual. Próximo passo é conferir a segunda rodada, complementar testes e finalizar documentação e evidências.

## Segunda rodada de QA e agenda

- Ensaio ampliado de duas contas aprovado em 3300, com ajuda manual sem ativar o discador. Cypress anterior aprovado novamente em 28/28, com mais um caso real offline e outro com Ollama local. O serviço local de IA iniciado para o ensaio foi encerrado.
- backend/src/sus.ts sincroniza compromissos da rede em transação. Mudanças de data invalidam confirmação e recibos. Encerramento e retirada de data encerram a agenda anterior. network-contract.ts, network-items.ts e o cliente agora preservam o prazo na edição. Testes adicionais de aceite simultâneo, OCR, tarefa, expiração, remarcação, cápsula inversa, autorização e escalonamento. Integração em 50/50.
- Em curso, terceira sessão de navegador, persistência do convite durante reinício controlado do PostgreSQL de teste e documentação consolidada. Recursos coletados em qa/evidencias/hera-support/recursos-locais.txt.

## 10V–W · Evidências e retomada do laboratório

- scripts/support-e2e.mjs validou três contextos independentes, alternância de titular, cadastro sintético pela API, uso de código e link em aba aberta, QR renderizado, ajuda manual, cápsula, cenário de 48, resposta e privacidade. Exercitada a manutenção de prazo após corrigir retorno antecipado no formulário. scripts/persistence.mjs preservou também o convite após reinício e login.
- Resultado local de 20/12 em qa/evidencias/hera-support. 96 testes de unidade e servidor, 50 integrações, Cypress 28 mais 2 modalidades reais de disponibilidade da IA. Build, lint, typecheck e verificar aprovados. Backup lido novamente com pg_restore, SHA-256 do dump e inventário aprovados. Porta 3000 com nove migrations e três containers saudáveis.
- README, docs/API, TESTES, HERA_SUPPORT, HERA_ALERTA e PRIVACIDADE_REDE_APOIO atualizados. QA em qa/docs com 89 casos de teste, plano, matriz e defeitos. scripts/support-lab.mjs e package.json permitem reabrir a demonstração em 3300 sem depender dos processos temporários, da IA ou de credenciais copiadas do desenvolvimento. A instância hera10-postgres-test foi parada preservando seu volume. Próximo ponto é conferir as capturas e métricas no Compose exclusivo da banca.

## Estado de entrega em 20/12/2026

- Desenvolvimento em [3000](http://localhost:3000) e laboratório em [3300](http://localhost:3300) com HTTP 200 e três containers saudáveis em cada projeto. OpenAPI local com seis rotas de rede. As duas pilhas têm nove migrations. Na pilha de apresentação, só a interface é publicada em loopback. O laboratório usa .env.support-lab privado, ignorado pelo Git e pelo Docker e volume próprio. Reabrir com `npm run lab:support`, encerrar com `npm run lab:support -- stop`. Usar perfis de navegador separados.
- Roteiro final do Playwright no projeto hera-support-lab com três contextos aprovado. Após a limpeza das contas efêmeras da própria suíte, a consulta ao laboratório retornou zero contas, zero itens e zero simulações. Sem carga na VPS. Foram conferidos 30 arquivos em cada porta. [Testes](../qa/docs/controle_de_execucao.md), [desempenho](../qa/docs/desempenho_hera_support.md), [capturas e logs](../qa/evidencias/hera-support/).
- Próxima retomada em [TESTES](TESTES.md#etapa-10). Fazer os seis casos manuais, com prioridade ao Safari físico, QR, VoiceOver e validação das orientações. Sem localização temporária, recorrência, push, sensores ou promessa de atendimento. Verificar retenção, aviso de depreciação do pg e espaço local antes de mais builds. O monitoramento foi amostral. O laboratório permanece vedado em produção.
- Árvore de trabalho sem commit ou push. Nada enviado à VPS e nenhuma alteração de DNS. Não remover volumes, inclusive os de testes.
