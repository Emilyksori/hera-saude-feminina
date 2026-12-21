# Matriz de rastreabilidade da HERA

A matriz associa requisitos aos casos e aos scripts. O [histórico de QA](controle_de_execucao.md) registra os resultados de rodadas anteriores.

## HERA Care

<details open>
<summary>✅ Requisitos funcionais e verificações automatizadas</summary>

| Seção | Caso | Fluxo | Camada | Teste ou roteiro |
| --- | --- | --- | --- | --- |
| 01 | [CT-CARE-001](casos_de_teste_hera_care.md#ct-care-001) | Conta vazia | Vitest | [Vitest](../../backend/tests/care.test.ts) |
| 01 | [CT-CARE-002](casos_de_teste_hera_care.md#ct-care-002) | Episódio único | Vitest | [Vitest](../../backend/tests/care.test.ts) |
| 02 | [CT-CARE-003](casos_de_teste_hera_care.md#ct-care-003) | Sintomas no mesmo dia | Vitest | [Vitest](../../backend/tests/care.test.ts) |
| 01 | [CT-CARE-004](casos_de_teste_hera_care.md#ct-care-004) | Recorrência em dias diferentes | Vitest | [Vitest](../../backend/tests/care.test.ts) |
| 01 | [CT-CARE-005](casos_de_teste_hera_care.md#ct-care-005) | Dor zero e fase registrada | Cypress | [Cypress](../../cypress/e2e/care.cy.js) |
| 01 | [CT-CARE-006](casos_de_teste_hera_care.md#ct-care-006) | Dor máxima e média | Vitest | [Vitest](../../backend/tests/care.test.ts) |
| 01 | [CT-CARE-007](casos_de_teste_hera_care.md#ct-care-007) | Opcionais ausentes | Vitest | [Vitest](../../backend/tests/care.test.ts) |
| 02 | [CT-CARE-008](casos_de_teste_hera_care.md#ct-care-008) | Período anterior vazio | Vitest | [Vitest](../../backend/tests/care.test.ts) |
| 04 | [CT-CARE-009](casos_de_teste_hera_care.md#ct-care-009) | Denominador zero | Vitest | [Vitest](../../backend/tests/care.test.ts) |
| 09 | [CT-CARE-010](casos_de_teste_hera_care.md#ct-care-010) | Filtros inválidos | Integração | [Integração](../../backend/tests/integration.test.ts) |
| 01 | [CT-CARE-011](casos_de_teste_hera_care.md#ct-care-011) | Mudança de mês | Vitest | [Vitest](../../backend/tests/care.test.ts) |
| 01 | [CT-CARE-012](casos_de_teste_hera_care.md#ct-care-012) | Mudança de ano | Vitest | [Vitest](../../backend/tests/care.test.ts) |
| 01 | [CT-CARE-013](casos_de_teste_hera_care.md#ct-care-013) | Fuso de São Paulo | Integração | [Integração](../../backend/tests/integration.test.ts) |
| 03 | [CT-CARE-014](casos_de_teste_hera_care.md#ct-care-014) | Ciclo incompleto | Vitest | [Vitest](../../backend/tests/care.test.ts) |
| 03 | [CT-CARE-015](casos_de_teste_hera_care.md#ct-care-015) | Menopausa | Vitest | [Vitest](../../backend/tests/care.test.ts) |
| 03 | [CT-CARE-016](casos_de_teste_hera_care.md#ct-care-016) | Gestação | Vitest | [Vitest](../../backend/tests/care.test.ts) |
| 04 | [CT-CARE-017](casos_de_teste_hera_care.md#ct-care-017) | Unidades diferentes | Vitest | [Vitest](../../backend/tests/care.test.ts) |
| 04 | [CT-CARE-018](casos_de_teste_hera_care.md#ct-care-018) | Decimais e datas ambíguas | Vitest | [Vitest](../../backend/tests/care.test.ts) |
| 06 | [CT-CARE-019](casos_de_teste_hera_care.md#ct-care-019) | Seleção e edição do PDF | Cypress | [Cypress](../../cypress/e2e/care.cy.js) |
| 06 | [CT-CARE-020](casos_de_teste_hera_care.md#ct-care-020) | Exclusão de dados privados | Cypress | [Cypress](../../cypress/e2e/care.cy.js) |
| 08 | [CT-CARE-021](casos_de_teste_hera_care.md#ct-care-021) | Isolamento e revisão | Integração | [Integração](../../backend/tests/integration.test.ts) |
| 07 | [CT-CARE-022](casos_de_teste_hera_care.md#ct-care-022) | Sem provedor e resposta inválida | Vitest | [Vitest](../../backend/tests/care.test.ts) |
| 07 | [CT-CARE-023](casos_de_teste_hera_care.md#ct-care-023) | Revogação durante a chamada | Vitest | [Vitest](../../backend/tests/care.test.ts) |
| 07 | [CT-CARE-024](casos_de_teste_hera_care.md#ct-care-024) | Limite e timeout | Vitest | [Vitest](../../backend/tests/care.test.ts) |
| 01 | [CT-CARE-025](casos_de_teste_hera_care.md#ct-care-025) | Impacto e duração | Vitest | [Vitest](../../backend/tests/care.test.ts) |
| 03 | [CT-CARE-026](casos_de_teste_hera_care.md#ct-care-026) | Método e categorias do diário | Vitest | [Vitest](../../backend/tests/care.test.ts) |
| 05 | [CT-CARE-027](casos_de_teste_hera_care.md#ct-care-027) | Recuperação e filtro personalizado | Cypress | [Cypress](../../cypress/e2e/care.cy.js) |
| 05 | [CT-CARE-028](casos_de_teste_hera_care.md#ct-care-028) | Temas, largura e navegação | Cypress | [Cypress](../../cypress/e2e/care.cy.js) |
| 03 | [CT-CARE-029](casos_de_teste_hera_care.md#ct-care-029) | Pós-parto | Vitest | [Vitest](../../backend/tests/care.test.ts) |
| 03 | [CT-CARE-030](casos_de_teste_hera_care.md#ct-care-030) | Saúde geral | Vitest | [Vitest](../../backend/tests/care.test.ts) |
| 09 | [CT-CARE-031](casos_de_teste_hera_care.md#ct-care-031) | Sessão e Swagger | Integração | [Integração](../../backend/tests/integration.test.ts) |
| 06 | [CT-CARE-032](casos_de_teste_hera_care.md#ct-care-032) | Consentimento de notas e intimidade | Integração | [Integração](../../backend/tests/integration.test.ts) |
| 11 | [CT-CARE-033](casos_de_teste_hera_care.md#ct-care-033) | Persistência após recriação | Persistência | [Persistência](../../scripts/persistence.mjs) |
| 03 | [CT-CARE-034](casos_de_teste_hera_care.md#ct-care-034) | Proximidade e intensidade entre ciclos | Vitest | [Vitest](../../backend/tests/care.test.ts) |

</details>

<details>
<summary>🔎 Verificações de entrega e limites</summary>

| Seção | Verificação | Registro |
| --- | --- | --- |
| 08 | Segurança e privacidade | [Regras e fontes oficiais](../../docs/HERA_CARE.md#segurança-e-validação) e [integração](../../backend/tests/integration.test.ts) |
| 10 | Cobertura e ocorrências | [Casos](casos_de_teste_hera_care.md) e [bugs](bugs_encontrados.md#hera-care) |
| 11 | Regressão Vision e telas existentes | [Cypress](../../cypress/e2e/care.cy.js) |
| 11 | Porta 3000 e preservação de dados | Verificação de desenvolvimento |
| 12 | Arquitetura, API e testes | [Care](../../docs/HERA_CARE.md), [API](../../docs/API.md#hera-care) e [roteiro](../../docs/TESTES.md#qa-do-hera-care) |

⏳ As verificações manuais em dispositivos físicos estão no [controle](controle_de_execucao.md#hera-care) e não integram os resultados aprovados.

</details>

## HERA AI

Consulte também a [documentação técnica](../../docs/HERA_AI.md), os [defeitos](bugs_encontrados.md#hera-ai) e o [controle de execução](controle_de_execucao.md#hera-ai).

| Seção | Caso | Fluxo | Camada | Teste ou roteiro |
| --- | --- | --- | --- | --- |
| 03, 04 | [CT-AI-001](casos_de_teste_hera_ai.md#ct-ai-001) | Geração simulada | Vitest | [Vitest](../../backend/tests/ai.test.ts) |
| 02, 03 | [CT-AI-002](casos_de_teste_hera_ai.md#ct-ai-002) | Adaptador desligado ou URL externa | Vitest | [Vitest](../../backend/tests/ai.test.ts) |
| 03 | [CT-AI-003](casos_de_teste_hera_ai.md#ct-ai-003) | Tempo esgotado | Vitest | [Vitest](../../backend/tests/ai.test.ts) |
| 03, 07 | [CT-AI-004](casos_de_teste_hera_ai.md#ct-ai-004) | Ocupação e cancelamento | Vitest | [Vitest](../../backend/tests/ai.test.ts) |
| 03 | [CT-AI-005](casos_de_teste_hera_ai.md#ct-ai-005) | Limite por titular | Vitest | [Vitest](../../backend/tests/ai.test.ts) |
| 03, 05 | [CT-AI-006](casos_de_teste_hera_ai.md#ct-ai-006) | Estrutura obrigatória | Vitest | [Vitest](../../backend/tests/ai.test.ts) |
| 04, 05 | [CT-AI-007](casos_de_teste_hera_ai.md#ct-ai-007) | Fatos inventados e instruções clínicas | Vitest | [Vitest](../../backend/tests/ai.test.ts) |
| 05, 06 | [CT-AI-008](casos_de_teste_hera_ai.md#ct-ai-008) | Manipulação por texto | Vitest | [Vitest](../../backend/tests/ai.test.ts) |
| 04 | [CT-AI-009](casos_de_teste_hera_ai.md#ct-ai-009) | Unidades e precisão | Vitest | [Vitest](../../backend/tests/ai.test.ts) |
| 04 | [CT-AI-010](casos_de_teste_hera_ai.md#ct-ai-010) | Dados insuficientes | Vitest | [Vitest](../../backend/tests/ai.test.ts) |
| 03, 05 | [CT-AI-011](casos_de_teste_hera_ai.md#ct-ai-011) | Falha sem expor conteúdo | Vitest | [Vitest](../../backend/tests/ai.test.ts) |
| 04 | [CT-AI-012](casos_de_teste_hera_ai.md#ct-ai-012) | Zero e ausência | Vitest | [Vitest](../../backend/tests/ai.test.ts) |
| 03, 06 | [CT-AI-013](casos_de_teste_hera_ai.md#ct-ai-013) | Autorização e isolamento | Integração | [Integração](../../backend/tests/integration.test.ts) |
| 03, 04 | [CT-AI-014](casos_de_teste_hera_ai.md#ct-ai-014) | Continuidade do Care | Integração | [Integração](../../backend/tests/integration.test.ts) |
| 06, 07 | [CT-AI-015](casos_de_teste_hera_ai.md#ct-ai-015) | Conta vazia | Cypress | [Cypress](../../cypress/e2e/ai.cy.js) |
| 06, 07 | [CT-AI-016](casos_de_teste_hera_ai.md#ct-ai-016) | Aceite, cancelamento e quatro paletas | Cypress | [Cypress](../../cypress/e2e/ai.cy.js) e 390 px |
| 03, 07 | [CT-AI-017](casos_de_teste_hera_ai.md#ct-ai-017) | Descarte do resumo por regras | Cypress | [Cypress](../../cypress/e2e/ai.cy.js) |
| 04, 06, 07 | [CT-AI-018](casos_de_teste_hera_ai.md#ct-ai-018) | Geração real e PDF | Cypress real | [Cypress real](../../cypress/real/ollama.cy.js) e consulta |
| 02, 03 | [CT-AI-019](casos_de_teste_hera_ai.md#ct-ai-019) | Aplicação sem Ollama | Cypress sem IA | [Cypress sem IA](../../cypress/real/offline.cy.js) |
| 03, 05 | [CT-AI-020](casos_de_teste_hera_ai.md#ct-ai-020) | Resposta inválida no socket | Vitest | [Vitest](../../backend/tests/ai.test.ts) |
| 08 | [CT-AI-021](casos_de_teste_hera_ai.md#ct-ai-021) | Persistência na recriação | Docker | [Docker](../../scripts/persistence.mjs) |
| 01, 02, 09 | [CT-AI-022](casos_de_teste_hera_ai.md#ct-ai-022) | GPU e fidelidade factual | Ollama | Ollama e métricas |

## HERA SUS

Os casos compartilham execuções quando uma mesma sequência verifica vários requisitos. O histórico da persistência e da verificação de fontes está no [registro de QA](controle_de_execucao.md#hera-sus).

| Requisito | Caso de teste | Automação | Teste ou roteiro |
| --- | --- | --- | --- |
| Espera | [CT-SUS-001 · Dia inicial](casos_de_teste_hera_sus.md#ct-sus-001) | [SUS 01](../../backend/tests/sus.test.ts) | [Vitest · SUS 01](../../backend/tests/sus.test.ts) |
| Espera | [CT-SUS-002 · Ano bissexto e virada de ano](casos_de_teste_hera_sus.md#ct-sus-002) | [SUS 02](../../backend/tests/sus.test.ts) | [Vitest · SUS 02](../../backend/tests/sus.test.ts) |
| Etapas | [CT-SUS-003 · Calendário inválido](casos_de_teste_hera_sus.md#ct-sus-003) | [SUS 03](../../backend/tests/sus.test.ts) | [Vitest · SUS 03](../../backend/tests/sus.test.ts) |
| Etapas | [CT-SUS-004 · Cronologia da solicitação](casos_de_teste_hera_sus.md#ct-sus-004) | [SUS 03](../../backend/tests/sus.test.ts) | [Vitest · SUS 03](../../backend/tests/sus.test.ts) |
| Pós-consulta | [CT-SUS-005 · Retorno e lembrete](casos_de_teste_hera_sus.md#ct-sus-005) | [SUS 04](../../backend/tests/sus.test.ts) | [Vitest · SUS 04](../../backend/tests/sus.test.ts) |
| Espera | [CT-SUS-006 · Situações pessoais](casos_de_teste_hera_sus.md#ct-sus-006) | [SUS 05](../../backend/tests/sus.test.ts) | [Vitest · SUS 05](../../backend/tests/sus.test.ts) |
| Jornada | [CT-SUS-007 · Entrada estrita](casos_de_teste_hera_sus.md#ct-sus-007) | [SUS 06](../../backend/tests/sus.test.ts) | [Vitest · SUS 06](../../backend/tests/sus.test.ts) |
| Localiza | [CT-SUS-008 · Município inválido e arquivo ausente](casos_de_teste_hera_sus.md#ct-sus-008) | [SUS 07](../../backend/tests/sus.test.ts) | [Vitest · SUS 07](../../backend/tests/sus.test.ts) |
| Localiza | [CT-SUS-009 · Distância em linha reta](casos_de_teste_hera_sus.md#ct-sus-009) | [SUS 08](../../backend/tests/sus.test.ts) | [Vitest · SUS 08](../../backend/tests/sus.test.ts) |
| Localiza | [CT-SUS-010 · Bairro e categoria](casos_de_teste_hera_sus.md#ct-sus-010) | [SUS 09](../../backend/tests/sus.test.ts) | [Vitest · SUS 09](../../backend/tests/sus.test.ts) |
| Privacidade | [CT-SUS-011 · Sessão e perfil](casos_de_teste_hera_sus.md#ct-sus-011) | [SUS 10](../../backend/tests/integration.test.ts) | [PostgreSQL · SUS 10](../../backend/tests/integration.test.ts) |
| Localiza | [CT-SUS-012 · Município com e sem cobertura](casos_de_teste_hera_sus.md#ct-sus-012) | [SUS 10](../../backend/tests/integration.test.ts) | [PostgreSQL · SUS 10](../../backend/tests/integration.test.ts) |
| Localiza | [CT-SUS-013 · Favoritos privados e revogáveis](casos_de_teste_hera_sus.md#ct-sus-013) | [SUS 10](../../backend/tests/integration.test.ts) | [PostgreSQL · SUS 10](../../backend/tests/integration.test.ts) |
| API | [CT-SUS-014 · Contrato de gravação](casos_de_teste_hera_sus.md#ct-sus-014) | [SUS 10](../../backend/tests/integration.test.ts) | [PostgreSQL · SUS 10](../../backend/tests/integration.test.ts) |
| Jornada | [CT-SUS-015 · Sintomas, exames e revisão](casos_de_teste_hera_sus.md#ct-sus-015) | [SUS 11](../../backend/tests/integration.test.ts) | [PostgreSQL · SUS 11](../../backend/tests/integration.test.ts) |
| Privacidade | [CT-SUS-016 · Segunda conta](casos_de_teste_hera_sus.md#ct-sus-016) | [SUS 11](../../backend/tests/integration.test.ts) | [PostgreSQL · SUS 11](../../backend/tests/integration.test.ts) |
| Jornada | [CT-SUS-017 · Edição concorrente e histórico](casos_de_teste_hera_sus.md#ct-sus-017) | [SUS 11](../../backend/tests/integration.test.ts) | [PostgreSQL · SUS 11](../../backend/tests/integration.test.ts) |
| Vision | [CT-SUS-018 · Estabilidade após reordenação](casos_de_teste_hera_sus.md#ct-sus-018) | [SUS 11](../../backend/tests/integration.test.ts) | [PostgreSQL · SUS 11](../../backend/tests/integration.test.ts) |
| Etapas | [CT-SUS-019 · Isolamento entre jornadas](casos_de_teste_hera_sus.md#ct-sus-019) | [SUS 12](../../backend/tests/integration.test.ts) | [PostgreSQL · SUS 12](../../backend/tests/integration.test.ts) |
| Espera | [CT-SUS-020 · Atendimento e novo pedido](casos_de_teste_hera_sus.md#ct-sus-020) | [SUS 12](../../backend/tests/integration.test.ts) | [PostgreSQL · SUS 12](../../backend/tests/integration.test.ts) |
| Etapas | [CT-SUS-021 · Origem vinculada](casos_de_teste_hera_sus.md#ct-sus-021) | [SUS 12](../../backend/tests/integration.test.ts) | [PostgreSQL · SUS 12](../../backend/tests/integration.test.ts) |
| Jornada | [CT-SUS-022 · Arquivamento sem perda](casos_de_teste_hera_sus.md#ct-sus-022) | [SUS 12](../../backend/tests/integration.test.ts) | [PostgreSQL · SUS 12](../../backend/tests/integration.test.ts) |
| Jornada | [CT-SUS-023 · Paginação](casos_de_teste_hera_sus.md#ct-sus-023) | [SUS 13](../../backend/tests/integration.test.ts) | [PostgreSQL · SUS 13](../../backend/tests/integration.test.ts) |
| Care | [CT-SUS-024 · Informações adicionais](casos_de_teste_hera_sus.md#ct-sus-024) | [SUS 13](../../backend/tests/integration.test.ts) | [PostgreSQL · SUS 13](../../backend/tests/integration.test.ts) |
| Localiza | [CT-SUS-025 · Busca manual e campos ausentes](casos_de_teste_hera_sus.md#ct-sus-025) | [SUS 14](../../cypress/e2e/sus.cy.js) | Cypress · SUS 14 |
| Localiza | [CT-SUS-026 · Permissão de localização](casos_de_teste_hera_sus.md#ct-sus-026) | [SUS 14](../../cypress/e2e/sus.cy.js) | Cypress · SUS 14 |
| Localiza | [CT-SUS-027 · Mapa, rota e favorito](casos_de_teste_hera_sus.md#ct-sus-027) | [SUS 14](../../cypress/e2e/sus.cy.js) | Cypress · SUS 14 |
| Localiza | [CT-SUS-028 · Catálogo indisponível](casos_de_teste_hera_sus.md#ct-sus-028) | [SUS 15](../../cypress/e2e/sus.cy.js) | Cypress · SUS 15 |
| Direitos | [CT-SUS-029 · Acesso sem credenciais](casos_de_teste_hera_sus.md#ct-sus-029) | [SUS 15](../../cypress/e2e/sus.cy.js) | Cypress · SUS 15 |
| Jornada | [CT-SUS-030 · Cadastro e checklist](casos_de_teste_hera_sus.md#ct-sus-030) | [SUS 16](../../cypress/e2e/sus.cy.js) | Cypress · SUS 16 |
| Espera | [CT-SUS-031 · Consulta agendada](casos_de_teste_hera_sus.md#ct-sus-031) | [SUS 16](../../cypress/e2e/sus.cy.js) | Cypress · SUS 16 |
| Pós-consulta | [CT-SUS-032 · Registro e criação de retorno](casos_de_teste_hera_sus.md#ct-sus-032) | [SUS 16](../../cypress/e2e/sus.cy.js) | Cypress · SUS 16 |
| Jornada | [CT-SUS-033 · Finalização, arquivo e reabertura](casos_de_teste_hera_sus.md#ct-sus-033) | [SUS 16](../../cypress/e2e/sus.cy.js) | Cypress · SUS 16 |
| Passaporte | [CT-SUS-034 · Seleção mínima](casos_de_teste_hera_sus.md#ct-sus-034) | [SUS 17](../../cypress/e2e/sus.cy.js) | Cypress · SUS 17 |
| Care | [CT-SUS-035 · Preparação sem Ollama](casos_de_teste_hera_sus.md#ct-sus-035) | [SUS 17](../../cypress/e2e/sus.cy.js) | Cypress · SUS 17 |
| Passaporte | [CT-SUS-036 · Revisão e PDF](casos_de_teste_hera_sus.md#ct-sus-036) | [SUS 17](../../cypress/e2e/sus.cy.js) | Cypress · SUS 17 |
| HERA AI | [CT-SUS-037 · Consentimento específico](casos_de_teste_hera_sus.md#ct-sus-037) | [SUS 17](../../cypress/e2e/sus.cy.js) | Cypress · SUS 17 |
| Interface | [CT-SUS-038 · Paletas e larguras](casos_de_teste_hera_sus.md#ct-sus-038) | [SUS 18](../../cypress/e2e/sus.cy.js) | Cypress · SUS 18 |
| Legado | [CT-SUS-039 · Acompanhamento rápido](casos_de_teste_hera_sus.md#ct-sus-039) | [SUS 19](../../cypress/e2e/sus.cy.js) | Cypress · SUS 19 |

## Etapa 07 · HERA Insights e Barreiras

| Requisito | Casos | Implementação e verificação |
| --- | --- | --- |
| Gestão e isolamento dos papéis | CT-INS-001 a 008 | auth, journal e observatory · [integração](../../backend/tests/integration.test.ts) |
| Supressão, filtros e território | CT-INS-009 a 016, 021, 027 e 028 | indicator-engine e observatory · [unidades](../../backend/tests/insights.test.ts) |
| Saúde, esperas e categorias | CT-INS-017 a 020, 022 a 026 e 029 | indicator-engine · [metodologia](../../docs/METODOLOGIA_INDICADORES.md) |
| Demo, mapa e navegação | CT-INS-030 a 035, 038 e 040 | insights-demo e gestao · [Cypress](../../cypress/e2e/insights.cy.js) |
| Arquivos protegidos | CT-INS-036 e 037 | gestao e PDF local · exportações |
| Massa e latência | CT-INS-039 | benchmark-insights · [desempenho](../../scripts/benchmark-insights.mjs) |
| Decisões, versões e revogação | CT-BAR-001 a 005 | contributions e barreiras · [PostgreSQL](../../backend/tests/integration.test.ts) |
| Respostas, encerramentos e dignidade | CT-BAR-006 a 016 | sus-engine, jornada e contributions · [navegador](../../cypress/e2e/barreiras.cy.js) |
| Persistência e sessão | CT-BAR-017 | persistence · [reinício](../../scripts/persistence.mjs) |

## Etapa 10 · 20/12/2026

| Requisito | Casos | Implementação e verificação |
| --- | --- | --- |
| 10A–B, 10D–E, 10S | CT-SUP-001–012, 022–025 e CT-PRIV-007–008 | Connect, painel e [Playwright](../../scripts/support-e2e.mjs) |
| 10C, 10P, 10R | CT-PRIV-001–021 | network-policy, projeção, revisão de acesso e integração PostgreSQL. Localização adiada |
| 10F–I | CT-SUP-013–021, CT-NOT-001–006 | network-items, sus, jornada, barreiras e integração |
| 10J–K | CT-MOM-001–006, CT-SUP-025 | Mensagens, guia e favoritos. Revisão de conteúdo e acessibilidade manual complementar |
| 10L–O | CT-ALERT-001–027 | training, network-training, integração e três contextos |
| 10Q | CT-NOT-001–010 | NetworkNotice, API e Playwright |
| 10T–W | Famílias acima e suíte legada | [Execução](controle_de_execucao.md), [roteiro](../../docs/TESTES.md#etapa-10) e [histórico de QA](controle_de_execucao.md) |
## Etapa 11

| Requisito | Casos | Verificação |
|---|---|---|
| Conta, isolamento, exportação e paletas | CT-BLOOM-001–012 | bloom.test.ts, bloom-e2e.mjs, iPhone pendente |
| Projeção, colisão, distribuição, persistência e benchmark | CT-GARDEN-001–019 | garden.test.ts, bloom.test.ts, bloom-e2e.mjs e persistence.mjs |
| Entregas físicas, legado e empresas | CT-DON-001–016 | bloom.test.ts e core.cy.js |
| Descarte, revisão e processamento local | CT-MED-001–008 | garden.test.ts, bloom.test.ts, bloom-e2e.mjs e conferência das fontes |
| Períodos, unidades e metas | CT-IMPACT-001–005 | bloom-e2e.mjs, bloom.test.ts e revisão manual |
| Coleção e progressão | CT-COL-001–004 e CT-GAME-001–006 | bloom.test.ts, bloom-e2e.mjs e inspeção visual |

[Detalhes por caso](casos_de_teste_hera_bloom.md)

## Devices · 20/12/2026

| Família | Implementação | Verificação |
| --- | --- | --- |
| CT-DEV | devices.js, community.js, app.js, sus.js | Playwright, devices.test.ts e inspeção |
| CT-OCR-DEV | device-ocr.js, device-parser.js, vision-reader.js | device.test.mjs, dez PNG e conferência no navegador |
| CT-IMP | device-files.js, device-worker.js, device-import.js | XML, ZIP e CSV em Node, XML e CSV em Chromium |
| CT-MEDICAO | device-data.js, device-contract.ts, devices.ts | PostgreSQL e persistence.mjs |
| CT-SIM | device-lab.js, network.js e motor Alerta | devices-e2e.mjs e support-e2e.mjs --devices |
| CT-DEV-PRIV | network-contract.ts, network.ts e sharedDevices | três contas, revogação e novo login |

[Casos e estados individuais](casos_de_teste_hera_devices.md)

## HERA Experience

| Requisito | Casos | Verificação |
| --- | --- | --- |
| Entrada, navegação, acessibilidade, sentimentos, mapa corporal e PWA | [Catálogo](casos_de_teste_hera_experience_revisao.md) | [Playwright](../../scripts/experience-e2e.mjs) e [persistência](../../scripts/persistence.mjs) |
