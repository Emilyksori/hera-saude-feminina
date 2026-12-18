# 🧭 Matriz de rastreabilidade do HERA Care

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
