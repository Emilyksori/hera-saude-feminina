# 🧭 Matriz de rastreabilidade da HERA

## HERA Care

<details open>
<summary>✅ Requisitos funcionais e verificações automatizadas</summary>

| Seção | Caso | Fluxo | Camada | Evidência |
| --- | --- | --- | --- | --- |
| 01 | [CT-CARE-001](casos_de_teste_hera_care.md#ct-care-001) | Conta vazia | Vitest | [Vitest](../evidencias/hera-care/local.txt#L67) |
| 01 | [CT-CARE-002](casos_de_teste_hera_care.md#ct-care-002) | Episódio único | Vitest | [Vitest](../evidencias/hera-care/local.txt#L67) |
| 02 | [CT-CARE-003](casos_de_teste_hera_care.md#ct-care-003) | Sintomas no mesmo dia | Vitest | [Vitest](../evidencias/hera-care/local.txt#L69) |
| 01 | [CT-CARE-004](casos_de_teste_hera_care.md#ct-care-004) | Recorrência em dias diferentes | Vitest | [Vitest](../evidencias/hera-care/local.txt#L69) |
| 01 | [CT-CARE-005](casos_de_teste_hera_care.md#ct-care-005) | Dor zero e fase registrada | Cypress | [Cypress](../evidencias/hera-care/cypress.txt#L26) |
| 01 | [CT-CARE-006](casos_de_teste_hera_care.md#ct-care-006) | Dor máxima e média | Vitest | [Vitest](../evidencias/hera-care/local.txt#L68) |
| 01 | [CT-CARE-007](casos_de_teste_hera_care.md#ct-care-007) | Opcionais ausentes | Vitest | [Vitest](../evidencias/hera-care/local.txt#L67) |
| 02 | [CT-CARE-008](casos_de_teste_hera_care.md#ct-care-008) | Período anterior vazio | Vitest | [Vitest](../evidencias/hera-care/local.txt#L70) |
| 04 | [CT-CARE-009](casos_de_teste_hera_care.md#ct-care-009) | Denominador zero | Vitest | [Vitest](../evidencias/hera-care/local.txt#L77) |
| 09 | [CT-CARE-010](casos_de_teste_hera_care.md#ct-care-010) | Filtros inválidos | Integração | [Integração](../evidencias/hera-care/integracao.txt#L40) |
| 01 | [CT-CARE-011](casos_de_teste_hera_care.md#ct-care-011) | Mudança de mês | Vitest | [Vitest](../evidencias/hera-care/local.txt#L71) |
| 01 | [CT-CARE-012](casos_de_teste_hera_care.md#ct-care-012) | Mudança de ano | Vitest | [Vitest](../evidencias/hera-care/local.txt#L71) |
| 01 | [CT-CARE-013](casos_de_teste_hera_care.md#ct-care-013) | Fuso de São Paulo | Integração | [Integração](../evidencias/hera-care/integracao.txt#L40) |
| 03 | [CT-CARE-014](casos_de_teste_hera_care.md#ct-care-014) | Ciclo incompleto | Vitest | [Vitest](../evidencias/hera-care/local.txt#L72) |
| 03 | [CT-CARE-015](casos_de_teste_hera_care.md#ct-care-015) | Menopausa | Vitest | [Vitest](../evidencias/hera-care/local.txt#L75) |
| 03 | [CT-CARE-016](casos_de_teste_hera_care.md#ct-care-016) | Gestação | Vitest | [Vitest](../evidencias/hera-care/local.txt#L73) |
| 04 | [CT-CARE-017](casos_de_teste_hera_care.md#ct-care-017) | Unidades diferentes | Vitest | [Vitest](../evidencias/hera-care/local.txt#L77) |
| 04 | [CT-CARE-018](casos_de_teste_hera_care.md#ct-care-018) | Decimais e datas ambíguas | Vitest | [Vitest](../evidencias/hera-care/local.txt#L77) |
| 06 | [CT-CARE-019](casos_de_teste_hera_care.md#ct-care-019) | Seleção e edição do PDF | Cypress | [Cypress](../evidencias/hera-care/cypress.txt#L25) |
| 06 | [CT-CARE-020](casos_de_teste_hera_care.md#ct-care-020) | Exclusão de dados privados | Cypress | [Cypress](../evidencias/hera-care/cypress.txt#L25) |
| 08 | [CT-CARE-021](casos_de_teste_hera_care.md#ct-care-021) | Isolamento e revisão | Integração | [Integração](../evidencias/hera-care/integracao.txt#L41) |
| 07 | [CT-CARE-022](casos_de_teste_hera_care.md#ct-care-022) | Sem provedor e resposta inválida | Vitest | [Vitest](../evidencias/hera-care/local.txt#L78) |
| 07 | [CT-CARE-023](casos_de_teste_hera_care.md#ct-care-023) | Revogação durante a chamada | Vitest | [Vitest](../evidencias/hera-care/local.txt#L79) |
| 07 | [CT-CARE-024](casos_de_teste_hera_care.md#ct-care-024) | Limite e timeout | Vitest | [Vitest](../evidencias/hera-care/local.txt#L80) |
| 01 | [CT-CARE-025](casos_de_teste_hera_care.md#ct-care-025) | Impacto e duração | Vitest | [Vitest](../evidencias/hera-care/local.txt#L68) |
| 03 | [CT-CARE-026](casos_de_teste_hera_care.md#ct-care-026) | Método e categorias do diário | Vitest | [Vitest](../evidencias/hera-care/local.txt#L81) |
| 05 | [CT-CARE-027](casos_de_teste_hera_care.md#ct-care-027) | Recuperação e filtro personalizado | Cypress | [Cypress](../evidencias/hera-care/cypress.txt#L23) |
| 05 | [CT-CARE-028](casos_de_teste_hera_care.md#ct-care-028) | Temas, largura e navegação | Cypress | [Cypress](../evidencias/hera-care/cypress.txt#L24) |
| 03 | [CT-CARE-029](casos_de_teste_hera_care.md#ct-care-029) | Pós-parto | Vitest | [Vitest](../evidencias/hera-care/local.txt#L74) |
| 03 | [CT-CARE-030](casos_de_teste_hera_care.md#ct-care-030) | Saúde geral | Vitest | [Vitest](../evidencias/hera-care/local.txt#L76) |
| 09 | [CT-CARE-031](casos_de_teste_hera_care.md#ct-care-031) | Sessão e Swagger | Integração | [Integração](../evidencias/hera-care/integracao.txt#L40) |
| 06 | [CT-CARE-032](casos_de_teste_hera_care.md#ct-care-032) | Consentimento de notas e intimidade | Integração | [Integração](../evidencias/hera-care/integracao.txt#L41) |
| 11 | [CT-CARE-033](casos_de_teste_hera_care.md#ct-care-033) | Persistência após recriação | Persistência | [Persistência](../evidencias/hera-care/persistencia.txt) |
| 03 | [CT-CARE-034](casos_de_teste_hera_care.md#ct-care-034) | Proximidade e intensidade entre ciclos | Vitest | [Vitest](../evidencias/hera-care/local.txt#L72) |

</details>

<details>
<summary>🔎 Verificações de entrega e limites</summary>

| Seção | Verificação | Registro |
| --- | --- | --- |
| 08 | Segurança e privacidade | [Regras e fontes oficiais](../../docs/HERA_CARE.md#segurança-e-validação) e [integração](../evidencias/hera-care/integracao.txt) |
| 10 | Cobertura e ocorrências | [Casos](casos_de_teste_hera_care.md) e [bugs](bugs_encontrados.md#hera-care) |
| 11 | Regressão Vision e telas existentes | [Cypress](../evidencias/hera-care/cypress.txt) |
| 11 | Porta 3000 e preservação de dados | [Verificação de desenvolvimento](../evidencias/hera-care/desenvolvimento.txt) |
| 12 | Arquitetura, API e testes | [Care](../../docs/HERA_CARE.md), [API](../../docs/API.md#hera-care) e [roteiro](../../docs/TESTES.md#qa-do-hera-care) |

⏳ As verificações manuais em dispositivos físicos estão no [controle](controle_de_execucao.md#hera-care) e não integram os resultados aprovados.

</details>

## HERA AI

Os números de seção correspondem à solicitação da etapa 05. As evidências de configuração do host e do ambiente local estão na [verificação de desenvolvimento](../evidencias/hera-ai/desenvolvimento.txt). Consulte também a [documentação técnica](../../docs/HERA_AI.md), os [defeitos](bugs_encontrados.md#hera-ai) e o [controle de execução](controle_de_execucao.md#hera-ai).

| Seção | Caso | Fluxo | Camada | Evidência |
| --- | --- | --- | --- | --- |
| 03, 04 | [CT-AI-001](casos_de_teste_hera_ai.md#ct-ai-001) | Geração simulada | Vitest | [Vitest](../evidencias/hera-ai/local.txt#L62) |
| 02, 03 | [CT-AI-002](casos_de_teste_hera_ai.md#ct-ai-002) | Adaptador desligado ou URL externa | Vitest | [Vitest](../evidencias/hera-ai/local.txt#L63) |
| 03 | [CT-AI-003](casos_de_teste_hera_ai.md#ct-ai-003) | Tempo esgotado | Vitest | [Vitest](../evidencias/hera-ai/local.txt#L64) |
| 03, 07 | [CT-AI-004](casos_de_teste_hera_ai.md#ct-ai-004) | Ocupação e cancelamento | Vitest | [Vitest](../evidencias/hera-ai/local.txt#L65) |
| 03 | [CT-AI-005](casos_de_teste_hera_ai.md#ct-ai-005) | Limite por titular | Vitest | [Vitest](../evidencias/hera-ai/local.txt#L66) |
| 03, 05 | [CT-AI-006](casos_de_teste_hera_ai.md#ct-ai-006) | Estrutura obrigatória | Vitest | [Vitest](../evidencias/hera-ai/local.txt#L67) |
| 04, 05 | [CT-AI-007](casos_de_teste_hera_ai.md#ct-ai-007) | Fatos inventados e instruções clínicas | Vitest | [Vitest](../evidencias/hera-ai/local.txt#L68) |
| 05, 06 | [CT-AI-008](casos_de_teste_hera_ai.md#ct-ai-008) | Manipulação por texto | Vitest | [Vitest](../evidencias/hera-ai/local.txt#L69) |
| 04 | [CT-AI-009](casos_de_teste_hera_ai.md#ct-ai-009) | Unidades e precisão | Vitest | [Vitest](../evidencias/hera-ai/local.txt#L70) |
| 04 | [CT-AI-010](casos_de_teste_hera_ai.md#ct-ai-010) | Dados insuficientes | Vitest | [Vitest](../evidencias/hera-ai/local.txt#L71) |
| 03, 05 | [CT-AI-011](casos_de_teste_hera_ai.md#ct-ai-011) | Falha sem expor conteúdo | Vitest | [Vitest](../evidencias/hera-ai/local.txt#L72) |
| 04 | [CT-AI-012](casos_de_teste_hera_ai.md#ct-ai-012) | Zero e ausência | Vitest | [Vitest](../evidencias/hera-ai/local.txt#L73) |
| 03, 06 | [CT-AI-013](casos_de_teste_hera_ai.md#ct-ai-013) | Autorização e isolamento | Integração | [Integração](../evidencias/hera-ai/integracao.txt#L42) |
| 03, 04 | [CT-AI-014](casos_de_teste_hera_ai.md#ct-ai-014) | Continuidade do Care | Integração | [Integração](../evidencias/hera-ai/integracao.txt#L43) |
| 06, 07 | [CT-AI-015](casos_de_teste_hera_ai.md#ct-ai-015) | Conta vazia | Cypress | [Cypress](../evidencias/hera-ai/regressao.txt#L24) |
| 06, 07 | [CT-AI-016](casos_de_teste_hera_ai.md#ct-ai-016) | Aceite, cancelamento e quatro paletas | Cypress | [Cypress](../evidencias/hera-ai/regressao.txt#L25) e [390 px](../evidencias/hera-ai/ai-390-tema-1.png) |
| 03, 07 | [CT-AI-017](casos_de_teste_hera_ai.md#ct-ai-017) | Descarte do resumo por regras | Cypress | [Cypress](../evidencias/hera-ai/regressao.txt#L26) |
| 04, 06, 07 | [CT-AI-018](casos_de_teste_hera_ai.md#ct-ai-018) | Geração real e PDF | Cypress real | [Cypress real](../evidencias/hera-ai/ollama.txt#L24) e [consulta](../evidencias/hera-ai/ai-consulta-real.png) |
| 02, 03 | [CT-AI-019](casos_de_teste_hera_ai.md#ct-ai-019) | Aplicação sem Ollama | Cypress sem IA | [Cypress sem IA](../evidencias/hera-ai/offline.txt#L24) |
| 03, 05 | [CT-AI-020](casos_de_teste_hera_ai.md#ct-ai-020) | Resposta inválida no socket | Vitest | [Vitest](../evidencias/hera-ai/local.txt#L74) |
| 08 | [CT-AI-021](casos_de_teste_hera_ai.md#ct-ai-021) | Persistência na recriação | Docker | [Docker](../evidencias/hera-ai/persistencia.txt#L37) |
| 01, 02, 09 | [CT-AI-022](casos_de_teste_hera_ai.md#ct-ai-022) | GPU e fidelidade factual | Ollama | [Ollama](../evidencias/hera-ai/gpu.txt#L4) e [métricas](../evidencias/hera-ai/benchmark-19.json) |
