# 🧪 Casos de teste do HERA Care

Rodada de 18/12/2026 com dados inteiramente sintéticos. Casos são verificações de requisitos. Vários casos podem utilizar uma única execução automatizada. Os links de evidência indicam a linha do cenário ou o log da persistência. Consulte a [matriz](matriz_rastreabilidade.md) e o [controle de execução](controle_de_execucao.md#hera-care).

<a id="ct-care-001"></a>
<details>
<summary>✅ CT-CARE-001 · Conta vazia</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Contagens zero e medidas indisponíveis. |
| Prioridade | Alta |
| Técnica de teste | Partição de equivalência |
| Pré-condições | Node 24, npm ci e Prisma Client gerado. |
| Massa de teste | Lista vazia. |
| Passos | 1. Preparar a massa sintética. 2. Executar metrics sem entradas. 3. Conferir a saída. |
| Resultado esperado | Contagens zero e medidas indisponíveis. |
| Resultado obtido | Zero registros, média e máxima nulas. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-care/local.txt#L67) |
| Teste automatizado | [backend/tests/care.test.ts](../../backend/tests/care.test.ts) · distingue conta vazia, episódio único e campos ausentes |

</details>

<a id="ct-care-002"></a>
<details>
<summary>✅ CT-CARE-002 · Episódio único</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Contar um dia e manter fase desconhecida. |
| Prioridade | Alta |
| Técnica de teste | Valor limite |
| Pré-condições | Node 24, npm ci e Prisma Client gerado. |
| Massa de teste | Uma cólica sem fase. |
| Passos | 1. Preparar a massa sintética. 2. Calcular métricas e agrupar por fase. 3. Conferir a saída. |
| Resultado esperado | Contar um dia e manter fase desconhecida. |
| Resultado obtido | Um episódio, um dia e fase unknown. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-care/local.txt#L67) |
| Teste automatizado | [backend/tests/care.test.ts](../../backend/tests/care.test.ts) · distingue conta vazia, episódio único e campos ausentes |

</details>

<a id="ct-care-003"></a>
<details>
<summary>✅ CT-CARE-003 · Sintomas no mesmo dia</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Um único dia para o par. |
| Prioridade | Alta |
| Técnica de teste | Combinação de pares |
| Pré-condições | Node 24, npm ci e Prisma Client gerado. |
| Massa de teste | Duas cólicas e um cansaço na mesma data. |
| Passos | 1. Preparar a massa sintética. 2. Agrupar por data e tipo. 3. Conferir a saída. |
| Resultado esperado | Um único dia para o par. |
| Resultado obtido | Um dia com três episódios associados. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-care/local.txt#L69) |
| Teste automatizado | [backend/tests/care.test.ts](../../backend/tests/care.test.ts) · conta pares por dia, recorrência mensal e fase por evento |

</details>

<a id="ct-care-004"></a>
<details>
<summary>✅ CT-CARE-004 · Recorrência em dias diferentes</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Duas datas em meses distintos. |
| Prioridade | Média |
| Técnica de teste | Partição temporal |
| Pré-condições | Node 24, npm ci e Prisma Client gerado. |
| Massa de teste | Cansaço em 29/02 e 01/03 de 2024. |
| Passos | 1. Preparar a massa sintética. 2. Consultar a frequência mensal. 3. Conferir a saída. |
| Resultado esperado | Duas datas em meses distintos. |
| Resultado obtido | Fevereiro e março retornados e dois dias. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-care/local.txt#L69) |
| Teste automatizado | [backend/tests/care.test.ts](../../backend/tests/care.test.ts) · conta pares por dia, recorrência mensal e fase por evento |

</details>

<a id="ct-care-005"></a>
<details>
<summary>✅ CT-CARE-005 · Dor zero e fase registrada</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Manter zero e fase escolhida. |
| Prioridade | Alta |
| Técnica de teste | Valor limite |
| Pré-condições | Pilha hera-test em 3300, API em modo de teste e conta sintética. |
| Massa de teste | Episódio com fase pós-parto e dor 0. |
| Passos | 1. Preparar a massa sintética. 2. Salvar pelo Care, recarregar e abrir o histórico por fase. 3. Conferir a saída. |
| Resultado esperado | Manter zero e fase escolhida. |
| Resultado obtido | Barra 0/10 e um episódio no pós-parto. |
| Status | ✅ Aprovado |
| Evidências | [Cypress](../evidencias/hera-care/cypress.txt#L26) |
| Teste automatizado | [cypress/e2e/care.cy.js](../../cypress/e2e/care.cy.js) · registra a fase do episódio e mantém o zero após recarregar |

</details>

<a id="ct-care-006"></a>
<details>
<summary>✅ CT-CARE-006 · Dor máxima e média</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Usar duas avaliações e preservar o máximo. |
| Prioridade | Alta |
| Técnica de teste | Valores limite |
| Pré-condições | Node 24, npm ci e Prisma Client gerado. |
| Massa de teste | Intensidades nula, 0 e 10. |
| Passos | 1. Preparar a massa sintética. 2. Somar avaliações e conferir denominador. 3. Conferir a saída. |
| Resultado esperado | Usar duas avaliações e preservar o máximo. |
| Resultado obtido | Média 5 e máxima 10. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-care/local.txt#L68) |
| Teste automatizado | [backend/tests/care.test.ts](../../backend/tests/care.test.ts) · preserva extremos 0 e 10, horas, trabalho e escola |

</details>

<a id="ct-care-007"></a>
<details>
<summary>✅ CT-CARE-007 · Opcionais ausentes</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Ignorar campos ausentes. |
| Prioridade | Alta |
| Técnica de teste | Partição de equivalência |
| Pré-condições | Node 24, npm ci e Prisma Client gerado. |
| Massa de teste | Dor nula e impacto vazio. |
| Passos | 1. Preparar a massa sintética. 2. Executar metrics e conferir as respostas. 3. Conferir a saída. |
| Resultado esperado | Ignorar campos ausentes. |
| Resultado obtido | Nenhuma avaliação nem resposta de impacto. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-care/local.txt#L67) |
| Teste automatizado | [backend/tests/care.test.ts](../../backend/tests/care.test.ts) · distingue conta vazia, episódio único e campos ausentes |

</details>

<a id="ct-care-008"></a>
<details>
<summary>✅ CT-CARE-008 · Período anterior vazio</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Indicar insuficiência para a comparação. |
| Prioridade | Alta |
| Técnica de teste | Tabela de decisão |
| Pré-condições | Node 24, npm ci e Prisma Client gerado. |
| Massa de teste | Registro atual e anterior vazio. |
| Passos | 1. Preparar a massa sintética. 2. Comparar janelas sem observações em ambas. 3. Conferir a saída. |
| Resultado esperado | Indicar insuficiência para a comparação. |
| Resultado obtido | Variações de episódios, dias e dor nulas. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-care/local.txt#L70) |
| Teste automatizado | [backend/tests/care.test.ts](../../backend/tests/care.test.ts) · não imputa período vazio nem média ausente |

</details>

<a id="ct-care-009"></a>
<details>
<summary>✅ CT-CARE-009 · Denominador zero</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Preservar a diferença numérica sem percentual. |
| Prioridade | Alta |
| Técnica de teste | Valor limite |
| Pré-condições | Node 24, npm ci e Prisma Client gerado. |
| Massa de teste | Valor prévio 0 e atual 2,5. |
| Passos | 1. Preparar a massa sintética. 2. Calcular variação da série. 3. Conferir a saída. |
| Resultado esperado | Preservar a diferença numérica sem percentual. |
| Resultado obtido | Diferença 2,5 e percentual nulo. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-care/local.txt#L77) |
| Teste automatizado | [backend/tests/care.test.ts](../../backend/tests/care.test.ts) · compara decimais sem misturar unidades, datas empatadas ou dividir por zero |

</details>

<a id="ct-care-010"></a>
<details>
<summary>✅ CT-CARE-010 · Filtros inválidos</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Recusar a requisição. |
| Prioridade | Alta |
| Técnica de teste | Partições inválidas |
| Pré-condições | Pilha hera-test, HERA_TEST=1 e banco hera_test migrado. |
| Massa de teste | Data impossível, futura, invertida, parâmetro duplicado e filtros combinados. |
| Passos | 1. Preparar a massa sintética. 2. Consultar summary com cada entrada inválida. 3. Conferir a saída. |
| Resultado esperado | Recusar a requisição. |
| Resultado obtido | HTTP 400 nos casos exercitados. |
| Status | ✅ Aprovado |
| Evidências | [Integração](../evidencias/hera-care/integracao.txt#L40) |
| Teste automatizado | [backend/tests/integration.test.ts](../../backend/tests/integration.test.ts) · protege as rotas, documenta filtros e rejeita períodos inválidos |

</details>

<a id="ct-care-011"></a>
<details>
<summary>✅ CT-CARE-011 · Mudança de mês</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Iniciar depois de 29/02. |
| Prioridade | Média |
| Técnica de teste | Análise de fronteira |
| Pré-condições | Node 24, npm ci e Prisma Client gerado. |
| Massa de teste | 31/08/2024 e recuo de seis meses. |
| Passos | 1. Preparar a massa sintética. 2. Calcular janela sem ultrapassar fevereiro. 3. Conferir a saída. |
| Resultado esperado | Iniciar depois de 29/02. |
| Resultado obtido | Início em 01/03/2024. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-care/local.txt#L71) |
| Teste automatizado | [backend/tests/care.test.ts](../../backend/tests/care.test.ts) · atravessa mês, ano e fevereiro bissexto com janelas equivalentes |

</details>

<a id="ct-care-012"></a>
<details>
<summary>✅ CT-CARE-012 · Mudança de ano</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Duas janelas inclusivas adjacentes. |
| Prioridade | Média |
| Técnica de teste | Análise de fronteira |
| Pré-condições | Node 24, npm ci e Prisma Client gerado. |
| Massa de teste | Sete dias até 02/01/2025. |
| Passos | 1. Preparar a massa sintética. 2. Comparar início atual e limites anteriores. 3. Conferir a saída. |
| Resultado esperado | Duas janelas inclusivas adjacentes. |
| Resultado obtido | Início em 27/12 e janela anterior de 20 a 26/12. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-care/local.txt#L71) |
| Teste automatizado | [backend/tests/care.test.ts](../../backend/tests/care.test.ts) · atravessa mês, ano e fevereiro bissexto com janelas equivalentes |

</details>

<a id="ct-care-013"></a>
<details>
<summary>✅ CT-CARE-013 · Fuso de São Paulo</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Mudar de ano à meia-noite local. |
| Prioridade | Alta |
| Técnica de teste | Valor limite |
| Pré-condições | Pilha hera-test, HERA_TEST=1 e banco hera_test migrado. |
| Massa de teste | 02h59min59s e 03h UTC de 01/01/2027. |
| Passos | 1. Preparar a massa sintética. 2. Calcular o dia civil de cada instante. 3. Conferir a saída. |
| Resultado esperado | Mudar de ano à meia-noite local. |
| Resultado obtido | 31/12/2026 e 01/01/2027. |
| Status | ✅ Aprovado |
| Evidências | [Integração](../evidencias/hera-care/integracao.txt#L40) |
| Teste automatizado | [backend/tests/integration.test.ts](../../backend/tests/integration.test.ts) · protege as rotas, documenta filtros e rejeita períodos inválidos |

</details>

<a id="ct-care-014"></a>
<details>
<summary>✅ CT-CARE-014 · Ciclo incompleto</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Excluir o último intervalo da distribuição. |
| Prioridade | Alta |
| Técnica de teste | Transição de estado |
| Pré-condições | Node 24, npm ci e Prisma Client gerado. |
| Massa de teste | Um início e depois três inícios com intervalos de 28 e 30 dias. |
| Passos | 1. Preparar a massa sintética. 2. Verificar duração, mediana e amplitude. 3. Conferir a saída. |
| Resultado esperado | Excluir o último intervalo da distribuição. |
| Resultado obtido | Média nula com um início. Com três, média 29, mediana 29 e amplitude 2. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-care/local.txt#L72) |
| Teste automatizado | [backend/tests/care.test.ts](../../backend/tests/care.test.ts) · exclui ciclo incompleto e calcula proximidade, dispersão e médias |

</details>

<a id="ct-care-015"></a>
<details>
<summary>✅ CT-CARE-015 · Menopausa</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Suprimir a análise menstrual. |
| Prioridade | Alta |
| Técnica de teste | Tabela de decisão |
| Pré-condições | Node 24, npm ci e Prisma Client gerado. |
| Massa de teste | Modo 3 com início antigo. |
| Passos | 1. Preparar a massa sintética. 2. Chamar cycles no modo selecionado. 3. Conferir a saída. |
| Resultado esperado | Suprimir a análise menstrual. |
| Resultado obtido | Bloco nulo. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-care/local.txt#L75) |
| Teste automatizado | [backend/tests/care.test.ts](../../backend/tests/care.test.ts) · oculta calendário fora da fase Ciclo, modo 3 |

</details>

<a id="ct-care-016"></a>
<details>
<summary>✅ CT-CARE-016 · Gestação</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Suprimir a análise menstrual. |
| Prioridade | Alta |
| Técnica de teste | Tabela de decisão |
| Pré-condições | Node 24, npm ci e Prisma Client gerado. |
| Massa de teste | Modo 1 com início antigo. |
| Passos | 1. Preparar a massa sintética. 2. Chamar cycles na gestação. 3. Conferir a saída. |
| Resultado esperado | Suprimir a análise menstrual. |
| Resultado obtido | Bloco nulo. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-care/local.txt#L73) |
| Teste automatizado | [backend/tests/care.test.ts](../../backend/tests/care.test.ts) · oculta calendário fora da fase Ciclo, modo 1 |

</details>

<a id="ct-care-017"></a>
<details>
<summary>✅ CT-CARE-017 · Unidades diferentes</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Evitar comparação cruzada. |
| Prioridade | Alta |
| Técnica de teste | Classes de equivalência |
| Pré-condições | Node 24, npm ci e Prisma Client gerado. |
| Massa de teste | Glicose em mg/dL e mmol/L. |
| Passos | 1. Preparar a massa sintética. 2. Separar as séries e verificar item sem par. 3. Conferir a saída. |
| Resultado esperado | Evitar comparação cruzada. |
| Resultado obtido | Duas séries, item isolado sem diferença. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-care/local.txt#L77) |
| Teste automatizado | [backend/tests/care.test.ts](../../backend/tests/care.test.ts) · compara decimais sem misturar unidades, datas empatadas ou dividir por zero |

</details>

<a id="ct-care-018"></a>
<details>
<summary>✅ CT-CARE-018 · Decimais e datas ambíguas</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Distinguir sinal, módulo e empate. |
| Prioridade | Alta |
| Técnica de teste | Tabela de decisão |
| Pré-condições | Node 24, npm ci e Prisma Client gerado. |
| Massa de teste | 2,5 e 2.1 e cenário com repetição de data. |
| Passos | 1. Preparar a massa sintética. 2. Comparar datas consecutivas e repetir com empate. 3. Conferir a saída. |
| Resultado esperado | Distinguir sinal, módulo e empate. |
| Resultado obtido | Δ −0,4, módulo 0,4 e −16%. Empates sem diferença. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-care/local.txt#L77) |
| Teste automatizado | [backend/tests/care.test.ts](../../backend/tests/care.test.ts) · compara decimais sem misturar unidades, datas empatadas ou dividir por zero |

</details>

<a id="ct-care-019"></a>
<details>
<summary>✅ CT-CARE-019 · Seleção e edição do PDF</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Incluir apenas itens selecionados e descartar edição obsoleta. |
| Prioridade | Alta |
| Técnica de teste | Fluxo ponta a ponta |
| Pré-condições | Pilha hera-test em 3300, API em modo de teste e conta sintética. |
| Massa de teste | Dois exames, dois medicamentos, documento estruturado, pergunta e episódios. |
| Passos | 1. Preparar a massa sintética. 2. Selecionar um de cada, gerar, editar, baixar e desmarcar exame. 3. Conferir a saída. |
| Resultado esperado | Incluir apenas itens selecionados e descartar edição obsoleta. |
| Resultado obtido | PDF com REVISTO, Item A, Documento A e 4,5 mmol/L. Editor descartado após mudança. |
| Status | ✅ Aprovado |
| Evidências | [Cypress](../evidencias/hera-care/cypress.txt#L25) |
| Teste automatizado | [cypress/e2e/care.cy.js](../../cypress/e2e/care.cy.js) · exporta apenas a seleção revisada e descarta o rascunho se a seleção mudar |

</details>

<a id="ct-care-020"></a>
<details>
<summary>✅ CT-CARE-020 · Exclusão de dados privados</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Excluir conteúdo privado, texto integral e itens desmarcados. |
| Prioridade | Alta |
| Técnica de teste | Teste negativo |
| Pré-condições | Pilha hera-test em 3300, API em modo de teste e conta sintética. |
| Massa de teste | Nota SEGREDO, relato PRIVADO e texto de laudo estruturado. |
| Passos | 1. Preparar a massa sintética. 2. Exportar sem marcar nota ou relato e ler o PDF. 3. Conferir a saída. |
| Resultado esperado | Excluir conteúdo privado, texto integral e itens desmarcados. |
| Resultado obtido | PDF sem SEGREDO, PRIVADO, TEXTO OCR, HDL ou Item B. |
| Status | ✅ Aprovado |
| Evidências | [Cypress](../evidencias/hera-care/cypress.txt#L25) |
| Teste automatizado | [cypress/e2e/care.cy.js](../../cypress/e2e/care.cy.js) · exporta apenas a seleção revisada e descarta o rascunho se a seleção mudar |

</details>

<a id="ct-care-021"></a>
<details>
<summary>✅ CT-CARE-021 · Isolamento e revisão</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Impedir leitura indevida e seleção obsoleta. |
| Prioridade | Alta |
| Técnica de teste | Controle de acesso |
| Pré-condições | Pilha hera-test, HERA_TEST=1 e banco hera_test migrado. |
| Massa de teste | Duas titulares e identificador de episódio da primeira. |
| Passos | 1. Preparar a massa sintética. 2. Ler pela segunda, solicitar item indisponível e fornecer revisão antiga. 3. Conferir a saída. |
| Resultado esperado | Impedir leitura indevida e seleção obsoleta. |
| Resultado obtido | Segunda conta vazia, seleções inválidas com 409 e userId rejeitado. |
| Status | ✅ Aprovado |
| Evidências | [Integração](../evidencias/hera-care/integracao.txt#L41) |
| Teste automatizado | [backend/tests/integration.test.ts](../../backend/tests/integration.test.ts) · isola contas, exige revisão atual e minimiza o resumo da consulta |

</details>

<a id="ct-care-022"></a>
<details>
<summary>✅ CT-CARE-022 · Sem provedor e resposta inválida</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Preservar a ordem fixa e rejeitar conteúdo externo. |
| Prioridade | Alta |
| Técnica de teste | Injeção de falha |
| Pré-condições | Node 24, npm ci e Prisma Client gerado. |
| Massa de teste | Registro de provedores vazio e resposta com campo extra. |
| Passos | 1. Preparar a massa sintética. 2. Organizar seções sem adaptador e com resposta inválida. 3. Conferir a saída. |
| Resultado esperado | Preservar a ordem fixa e rejeitar conteúdo externo. |
| Resultado obtido | Ordem padrão nos dois casos e validação rejeitou o campo. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-care/local.txt#L78) |
| Teste automatizado | [backend/tests/care.test.ts](../../backend/tests/care.test.ts) · funciona sem provedor e rejeita saída não estruturada ou inventada |

</details>

<a id="ct-care-023"></a>
<details>
<summary>✅ CT-CARE-023 · Revogação durante a chamada</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Bloquear envio sem aceite e invalidar a chamada cancelada. |
| Prioridade | Alta |
| Técnica de teste | Transição de estado |
| Pré-condições | Node 24, npm ci e Prisma Client gerado. |
| Massa de teste | Adaptador simulado sem rede e AbortController. |
| Passos | 1. Preparar a massa sintética. 2. Tentar sem consentimento, autorizar, revogar e repetir. 3. Conferir a saída. |
| Resultado esperado | Bloquear envio sem aceite e invalidar a chamada cancelada. |
| Resultado obtido | Uma única invocação e retorno na ordem padrão. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-care/local.txt#L79) |
| Teste automatizado | [backend/tests/care.test.ts](../../backend/tests/care.test.ts) · exige consentimento e interrompe provedor externo após revogação |

</details>

<a id="ct-care-024"></a>
<details>
<summary>✅ CT-CARE-024 · Limite e timeout</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Bloquear o excesso e manter a consulta disponível. |
| Prioridade | Alta |
| Técnica de teste | Valor limite e falha induzida |
| Pré-condições | Node 24, npm ci e Prisma Client gerado. |
| Massa de teste | Onze chamadas locais e adaptador sem resposta por 5 ms. |
| Passos | 1. Preparar a massa sintética. 2. Exceder dez chamadas e aguardar o prazo no outro adaptador. 3. Conferir a saída. |
| Resultado esperado | Bloquear o excesso e manter a consulta disponível. |
| Resultado obtido | Décima primeira recusada e ordem padrão após timeout. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-care/local.txt#L80) |
| Teste automatizado | [backend/tests/care.test.ts](../../backend/tests/care.test.ts) · limita chamadas e aplica timeout com retorno determinístico |

</details>

<a id="ct-care-025"></a>
<details>
<summary>✅ CT-CARE-025 · Impacto e duração</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Distinguir categorias e considerar duração zero. |
| Prioridade | Alta |
| Técnica de teste | Combinação de valores |
| Pré-condições | Node 24, npm ci e Prisma Client gerado. |
| Massa de teste | Trabalho interrompido, falta à aula, duração 2,5 h e 0 h. |
| Passos | 1. Preparar a massa sintética. 2. Calcular dias por categoria e média de horas. 3. Conferir a saída. |
| Resultado esperado | Distinguir categorias e considerar duração zero. |
| Resultado obtido | Um dia em cada categoria e média 1,25 h. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-care/local.txt#L68) |
| Teste automatizado | [backend/tests/care.test.ts](../../backend/tests/care.test.ts) · preserva extremos 0 e 10, horas, trabalho e escola |

</details>

<a id="ct-care-026"></a>
<details>
<summary>✅ CT-CARE-026 · Método e categorias do diário</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Distinguir intervalos anterior, durante e posterior e ignorar rótulos sem sintoma. |
| Prioridade | Alta |
| Técnica de teste | Tabela de decisão |
| Pré-condições | Node 24, npm ci e Prisma Client gerado. |
| Massa de teste | Três ciclos, início de método informado e registros sem sintoma nomeado. |
| Passos | 1. Preparar a massa sintética. 2. Situar o início do método e conferir os pares. 3. Conferir a saída. |
| Resultado esperado | Distinguir intervalos anterior, durante e posterior e ignorar rótulos sem sintoma. |
| Resultado obtido | Três relações temporais identificadas e um sintoma sem par. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-care/local.txt#L81) |
| Teste automatizado | [backend/tests/care.test.ts](../../backend/tests/care.test.ts) · separa registros sem sintoma nomeado e situa o início do método |

</details>

<a id="ct-care-027"></a>
<details>
<summary>✅ CT-CARE-027 · Recuperação e filtro personalizado</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Recuperar a tela e aplicar a janela escolhida. |
| Prioridade | Alta |
| Técnica de teste | Transição de estado |
| Pré-condições | Pilha hera-test em 3300, API em modo de teste e conta sintética. |
| Massa de teste | Conta vazia, uma resposta 503 simulada, datas de 2024. |
| Passos | 1. Preparar a massa sintética. 2. Repetir a consulta, aplicar datas e voltar a sete dias. 3. Conferir a saída. |
| Resultado esperado | Recuperar a tela e aplicar a janela escolhida. |
| Resultado obtido | Estado vazio e período de 29/02 a 01/03 exibidos. |
| Status | ✅ Aprovado |
| Evidências | [Cypress](../evidencias/hera-care/cypress.txt#L23) |
| Teste automatizado | [cypress/e2e/care.cy.js](../../cypress/e2e/care.cy.js) · vazio, falha recuperável, filtro personalizado e retorno aos sete dias |

</details>

<a id="ct-care-028"></a>
<details>
<summary>✅ CT-CARE-028 · Temas, largura e navegação</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Exibir referência e apenas a cólica no detalhe, sem estouro horizontal. |
| Prioridade | Média |
| Técnica de teste | Matriz de configuração |
| Pré-condições | Pilha hera-test em 3300, API em modo de teste e conta sintética. |
| Massa de teste | Quatro paletas, cinco larguras e dois tipos de sintoma. |
| Passos | 1. Preparar a massa sintética. 2. Abrir Glicose e barra de cólica, medir página e cartões em cada combinação. 3. Conferir a saída. |
| Resultado esperado | Exibir referência e apenas a cólica no detalhe, sem estouro horizontal. |
| Resultado obtido | Detalhe filtrado e limites de largura respeitados nas 20 combinações. |
| Status | ✅ Aprovado |
| Evidências | [Cypress](../evidencias/hera-care/cypress.txt#L24) |
| Teste automatizado | [cypress/e2e/care.cy.js](../../cypress/e2e/care.cy.js) · abre registros, compara leituras e cabe nas cinco larguras e quatro paletas |

</details>

<a id="ct-care-029"></a>
<details>
<summary>✅ CT-CARE-029 · Pós-parto</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Ocultar calendário. |
| Prioridade | Alta |
| Técnica de teste | Tabela de decisão |
| Pré-condições | Node 24, npm ci e Prisma Client gerado. |
| Massa de teste | Modo 2 com início prévio. |
| Passos | 1. Preparar a massa sintética. 2. Calcular o bloco menstrual. 3. Conferir a saída. |
| Resultado esperado | Ocultar calendário. |
| Resultado obtido | Bloco nulo. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-care/local.txt#L74) |
| Teste automatizado | [backend/tests/care.test.ts](../../backend/tests/care.test.ts) · oculta calendário fora da fase Ciclo, modo 2 |

</details>

<a id="ct-care-030"></a>
<details>
<summary>✅ CT-CARE-030 · Saúde geral</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Ocultar calendário. |
| Prioridade | Alta |
| Técnica de teste | Tabela de decisão |
| Pré-condições | Node 24, npm ci e Prisma Client gerado. |
| Massa de teste | Modo 4 com início prévio. |
| Passos | 1. Preparar a massa sintética. 2. Calcular o bloco menstrual. 3. Conferir a saída. |
| Resultado esperado | Ocultar calendário. |
| Resultado obtido | Bloco nulo. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-care/local.txt#L76) |
| Teste automatizado | [backend/tests/care.test.ts](../../backend/tests/care.test.ts) · oculta calendário fora da fase Ciclo, modo 4 |

</details>

<a id="ct-care-031"></a>
<details>
<summary>✅ CT-CARE-031 · Sessão e Swagger</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Exigir autenticação e documentar filtros. |
| Prioridade | Alta |
| Técnica de teste | Contrato e autorização |
| Pré-condições | Pilha hera-test, HERA_TEST=1 e banco hera_test migrado. |
| Massa de teste | Requisições anônimas e documento OpenAPI. |
| Passos | 1. Preparar a massa sintética. 2. Consultar seis rotas sem cookie e verificar parâmetros e corpo. 3. Conferir a saída. |
| Resultado esperado | Exigir autenticação e documentar filtros. |
| Resultado obtido | HTTP 401 nas seis rotas, parâmetros e corpo verificados. |
| Status | ✅ Aprovado |
| Evidências | [Integração](../evidencias/hera-care/integracao.txt#L40) |
| Teste automatizado | [backend/tests/integration.test.ts](../../backend/tests/integration.test.ts) · protege as rotas, documenta filtros e rejeita períodos inválidos |

</details>

<a id="ct-care-032"></a>
<details>
<summary>✅ CT-CARE-032 · Consentimento de notas e intimidade</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Proibir dados íntimos e exigir seleção para a nota. |
| Prioridade | Alta |
| Técnica de teste | Teste negativo |
| Pré-condições | Pilha hera-test, HERA_TEST=1 e banco hera_test migrado. |
| Massa de teste | Uma titular com relato, nota e registro íntimo. |
| Passos | 1. Preparar a massa sintética. 2. Gerar sem campos privados, tentar intimate e marcar apenas note. 3. Conferir a saída. |
| Resultado esperado | Proibir dados íntimos e exigir seleção para a nota. |
| Resultado obtido | Campo íntimo rejeitado com 400 e SEGREDO só no resumo autorizado. |
| Status | ✅ Aprovado |
| Evidências | [Integração](../evidencias/hera-care/integracao.txt#L41) |
| Teste automatizado | [backend/tests/integration.test.ts](../../backend/tests/integration.test.ts) · isola contas, exige revisão atual e minimiza o resumo da consulta |

</details>

<a id="ct-care-033"></a>
<details>
<summary>✅ CT-CARE-033 · Persistência após recriação</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Manter eventos, média, exames e documentos. |
| Prioridade | Alta |
| Técnica de teste | Recuperação |
| Pré-condições | Pilha hera-test e HERA_TEST_PORT=3300. |
| Massa de teste | Episódio de fase 2 com zero e Vision com leitura corrigida. |
| Passos | 1. Preparar a massa sintética. 2. Reiniciar e recriar hera-test, reler na sessão e repetir login. 3. Conferir a saída. |
| Resultado esperado | Manter eventos, média, exames e documentos. |
| Resultado obtido | Comparações de estado e média zero concluídas nas duas sessões. |
| Status | ✅ Aprovado |
| Evidências | [Persistência](../evidencias/hera-care/persistencia.txt) |
| Teste automatizado | [scripts/persistence.mjs](../../scripts/persistence.mjs) · npm run test:persistence |

</details>

<a id="ct-care-034"></a>
<details>
<summary>✅ CT-CARE-034 · Proximidade e intensidade entre ciclos</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Contar registros próximos e comparar médias de dor. |
| Prioridade | Alta |
| Técnica de teste | Análise de fronteira |
| Pré-condições | Node 24, npm ci e Prisma Client gerado. |
| Massa de teste | Eventos em 27/02, 29/02 e 01/03 de 2024. |
| Passos | 1. Preparar a massa sintética. 2. Calcular janela em torno do início de 29/02 e comparar ciclos completos. 3. Conferir a saída. |
| Resultado esperado | Contar registros próximos e comparar médias de dor. |
| Resultado obtido | Três episódios próximos e mudança de −5 pontos. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-care/local.txt#L72) |
| Teste automatizado | [backend/tests/care.test.ts](../../backend/tests/care.test.ts) · exclui ciclo incompleto e calcula proximidade, dispersão e médias |

</details>
