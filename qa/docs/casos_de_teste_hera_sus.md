# 🧪 Casos de teste do HERA SUS

Rodada de 19/12/2026 com dados sintéticos. Os 39 casos documentam as verificações agrupadas nos 19 testes SUS. Um teste pode exercer mais de um requisito. As verificações externas e de persistência estão no [controle de execução](controle_de_execucao.md#hera-sus). Consulte a [matriz](matriz_rastreabilidade.md#hera-sus) e o [plano](plano_de_testes.md).

<a id="ct-sus-001"></a>
<details>
<summary>✅ CT-SUS-001 · Dia inicial</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar dia inicial em Espera. |
| Prioridade | Alta |
| Técnica de teste | Valores limite |
| Pré-condições | Node 24, dependências e Prisma Client gerado. |
| Massa de teste | Pedido e consulta em 19/12/2026. |
| Passos | Calcular a diferença entre as duas datas. |
| Resultado esperado | Contar dias completos a partir de zero. |
| Resultado obtido | O cálculo retornou zero. |
| Status | ✅ Aprovado |
| Evidências | [Vitest · SUS 01](../evidencias/hera-sus/local.txt#L66) |
| Teste automatizado | [backend/tests/sus.test.ts](../../backend/tests/sus.test.ts) |

</details>

<a id="ct-sus-002"></a>
<details>
<summary>✅ CT-SUS-002 · Ano bissexto e virada de ano</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar ano bissexto e virada de ano em Espera. |
| Prioridade | Alta |
| Técnica de teste | Valores limite |
| Pré-condições | Node 24, dependências e Prisma Client gerado. |
| Massa de teste | 28/02 a 01/03 de 2024 e 31/12/2025 a 01/01/2026. |
| Passos | Calcular os dois intervalos. |
| Resultado esperado | Contar o dia 29 e atravessar dezembro. |
| Resultado obtido | Os intervalos foram de 2 e 1 dias. |
| Status | ✅ Aprovado |
| Evidências | [Vitest · SUS 02](../evidencias/hera-sus/local.txt#L67) |
| Teste automatizado | [backend/tests/sus.test.ts](../../backend/tests/sus.test.ts) |

</details>

<a id="ct-sus-003"></a>
<details>
<summary>✅ CT-SUS-003 · Calendário inválido</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar calendário inválido em Etapas. |
| Prioridade | Alta |
| Técnica de teste | Valores limite |
| Pré-condições | Node 24, dependências e Prisma Client gerado. |
| Massa de teste | 29/02/2025 e solicitação posterior ao dia de referência. |
| Passos | Validar a estrutura e as datas da etapa. |
| Resultado esperado | Rejeitar data inexistente e pedido futuro. |
| Resultado obtido | Ambas as entradas foram rejeitadas. |
| Status | ✅ Aprovado |
| Evidências | [Vitest · SUS 03](../evidencias/hera-sus/local.txt#L68) |
| Teste automatizado | [backend/tests/sus.test.ts](../../backend/tests/sus.test.ts) |

</details>

<a id="ct-sus-004"></a>
<details>
<summary>✅ CT-SUS-004 · Cronologia da solicitação</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar cronologia da solicitação em Etapas. |
| Prioridade | Alta |
| Técnica de teste | Valores limite |
| Pré-condições | Node 24, dependências e Prisma Client gerado. |
| Massa de teste | Agendamento, realização e lembrete anteriores ao pedido. |
| Passos | Validar cada inversão e uma realização futura. |
| Resultado esperado | Bloquear as quatro combinações. |
| Resultado obtido | Todos os casos retornaram falso. |
| Status | ✅ Aprovado |
| Evidências | [Vitest · SUS 03](../evidencias/hera-sus/local.txt#L68) |
| Teste automatizado | [backend/tests/sus.test.ts](../../backend/tests/sus.test.ts) |

</details>

<a id="ct-sus-005"></a>
<details>
<summary>✅ CT-SUS-005 · Retorno e lembrete</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar retorno e lembrete em Pós-consulta. |
| Prioridade | Alta |
| Técnica de teste | Valores limite |
| Pré-condições | Node 24, dependências e Prisma Client gerado. |
| Massa de teste | Pendência sem realização e consulta em 01/03/2024. |
| Passos | Informar retorno anterior, depois posterior e tentar manter lembrete. |
| Resultado esperado | Exigir realização, retorno coerente e ausência de lembrete ativo. |
| Resultado obtido | Só a combinação com retorno posterior sem lembrete foi aceita. |
| Status | ✅ Aprovado |
| Evidências | [Vitest · SUS 04](../evidencias/hera-sus/local.txt#L69) |
| Teste automatizado | [backend/tests/sus.test.ts](../../backend/tests/sus.test.ts) |

</details>

<a id="ct-sus-006"></a>
<details>
<summary>✅ CT-SUS-006 · Situações pessoais</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar situações pessoais em Espera. |
| Prioridade | Alta |
| Técnica de teste | Transição de estados |
| Pré-condições | Node 24, dependências e Prisma Client gerado. |
| Massa de teste | Consulta sem data de atendimento. |
| Passos | Informar agendamento e testar realização. |
| Resultado esperado | Distinguir pedido, agendamento e atendimento. |
| Resultado obtido | Foram observados Aguardando, Agendado e Realizado. |
| Status | ✅ Aprovado |
| Evidências | [Vitest · SUS 05](../evidencias/hera-sus/local.txt#L70) |
| Teste automatizado | [backend/tests/sus.test.ts](../../backend/tests/sus.test.ts) |

</details>

<a id="ct-sus-007"></a>
<details>
<summary>✅ CT-SUS-007 · Entrada estrita</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar entrada estrita em Jornada. |
| Prioridade | Alta |
| Técnica de teste | Partição de equivalência |
| Pré-condições | Node 24, dependências e Prisma Client gerado. |
| Massa de teste | Titular no corpo, título vazio, evento duplicado ou versão avulsa. |
| Passos | Enviar as quatro variantes ao validador. |
| Resultado esperado | Recusar campos e associações inválidas. |
| Resultado obtido | As quatro falharam na validação. |
| Status | ✅ Aprovado |
| Evidências | [Vitest · SUS 06](../evidencias/hera-sus/local.txt#L71) |
| Teste automatizado | [backend/tests/sus.test.ts](../../backend/tests/sus.test.ts) |

</details>

<a id="ct-sus-008"></a>
<details>
<summary>✅ CT-SUS-008 · Município inválido e arquivo ausente</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar município inválido e arquivo ausente em Localiza. |
| Prioridade | Alta |
| Técnica de teste | Partição de equivalência |
| Pré-condições | Node 24, dependências e Prisma Client gerado. |
| Massa de teste | Caminho em vez de código e pacote inexistente. |
| Passos | Validar o parâmetro e abrir o catálogo ausente. |
| Resultado esperado | Rejeitar o código e sinalizar erro de leitura. |
| Resultado obtido | O esquema recusou o valor e a leitura falhou conforme esperado. |
| Status | ✅ Aprovado |
| Evidências | [Vitest · SUS 07](../evidencias/hera-sus/local.txt#L72) |
| Teste automatizado | [backend/tests/sus.test.ts](../../backend/tests/sus.test.ts) |

</details>

<a id="ct-sus-009"></a>
<details>
<summary>✅ CT-SUS-009 · Distância em linha reta</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar distância em linha reta em Localiza. |
| Prioridade | Alta |
| Técnica de teste | Valores limite |
| Pré-condições | Node 24, dependências e Prisma Client gerado. |
| Massa de teste | Um grau no equador e pontos ausentes. |
| Passos | Calcular a distância e repetir sem coordenadas de origem ou destino. |
| Resultado esperado | Obter cerca de 111,195 km apenas no primeiro cenário. |
| Resultado obtido | O valor ficou na tolerância e as duas ausências retornaram distância nula. |
| Status | ✅ Aprovado |
| Evidências | [Vitest · SUS 08](../evidencias/hera-sus/local.txt#L73) |
| Teste automatizado | [backend/tests/sus.test.ts](../../backend/tests/sus.test.ts) |

</details>

<a id="ct-sus-010"></a>
<details>
<summary>✅ CT-SUS-010 · Bairro e categoria</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar bairro e categoria em Localiza. |
| Prioridade | Alta |
| Técnica de teste | Cenário de uso |
| Pré-condições | Node 24, dependências e Prisma Client gerado. |
| Massa de teste | UBS no Parque das Árvores e CAPS sem bairro. |
| Passos | Filtrar por arvores em cada tipo e limpar o termo. |
| Resultado esperado | Ignorar acentos e combinar filtros. |
| Resultado obtido | A UBS foi encontrada, a combinação com CAPS ficou vazia e o CAPS voltou ao limpar. |
| Status | ✅ Aprovado |
| Evidências | [Vitest · SUS 09](../evidencias/hera-sus/local.txt#L74) |
| Teste automatizado | [backend/tests/sus.test.ts](../../backend/tests/sus.test.ts) |

</details>

<a id="ct-sus-011"></a>
<details>
<summary>✅ CT-SUS-011 · Sessão e perfil</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar sessão e perfil em Privacidade. |
| Prioridade | Alta |
| Técnica de teste | Partição de equivalência |
| Pré-condições | Fastify de teste e PostgreSQL hera_test com sete migrations aplicadas. |
| Massa de teste | Requisições anônimas e perfil de gestão. |
| Passos | Acessar listas e gravações sem sessão e tentar acessar jornada e etapas com gestão. |
| Resultado esperado | Recusar a operação sem expor conteúdo. |
| Resultado obtido | As requisições testadas retornaram 401 e 403, respectivamente. |
| Status | ✅ Aprovado |
| Evidências | [PostgreSQL · SUS 10](../evidencias/hera-sus/integracao.txt#L44) |
| Teste automatizado | [backend/tests/integration.test.ts](../../backend/tests/integration.test.ts) |

</details>

<a id="ct-sus-012"></a>
<details>
<summary>✅ CT-SUS-012 · Município com e sem cobertura</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar município com e sem cobertura em Localiza. |
| Prioridade | Alta |
| Técnica de teste | Partição de equivalência |
| Pré-condições | Fastify de teste e PostgreSQL hera_test com sete migrations aplicadas. |
| Massa de teste | Códigos 000001 e 000002. |
| Passos | Consultar unidades dos dois municípios. |
| Resultado esperado | Responder com o recorte do código solicitado. |
| Resultado obtido | Uma unidade no primeiro e lista vazia no segundo. |
| Status | ✅ Aprovado |
| Evidências | [PostgreSQL · SUS 10](../evidencias/hera-sus/integracao.txt#L44) |
| Teste automatizado | [backend/tests/integration.test.ts](../../backend/tests/integration.test.ts) |

</details>

<a id="ct-sus-013"></a>
<details>
<summary>✅ CT-SUS-013 · Favoritos privados e revogáveis</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar favoritos privados e revogáveis em Localiza. |
| Prioridade | Alta |
| Técnica de teste | Partição de equivalência |
| Pré-condições | Fastify de teste e PostgreSQL hera_test com sete migrations aplicadas. |
| Massa de teste | Duas titulares e uma UBS sintética. |
| Passos | Tentar município incorreto, ativar para A, consultar B e desativar. |
| Resultado esperado | Validar a unidade e restringir o favorito à titular. |
| Resultado obtido | Código incompatível retornou 400. A passou de um para zero e B permaneceu sem favoritos. |
| Status | ✅ Aprovado |
| Evidências | [PostgreSQL · SUS 10](../evidencias/hera-sus/integracao.txt#L44) |
| Teste automatizado | [backend/tests/integration.test.ts](../../backend/tests/integration.test.ts) |

</details>

<a id="ct-sus-014"></a>
<details>
<summary>✅ CT-SUS-014 · Contrato de gravação</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar contrato de gravação em API. |
| Prioridade | Média |
| Técnica de teste | Partição de equivalência |
| Pré-condições | Fastify de teste e PostgreSQL hera_test com sete migrations aplicadas. |
| Massa de teste | Swagger gerado pelo Fastify. |
| Passos | Ler a operação POST de etapas. |
| Resultado esperado | Exigir corpo documentado. |
| Resultado obtido | requestBody.required estava ativo. |
| Status | ✅ Aprovado |
| Evidências | [PostgreSQL · SUS 10](../evidencias/hera-sus/integracao.txt#L44) |
| Teste automatizado | [backend/tests/integration.test.ts](../../backend/tests/integration.test.ts) |

</details>

<a id="ct-sus-015"></a>
<details>
<summary>✅ CT-SUS-015 · Sintomas, exames e revisão</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar sintomas, exames e revisão em Jornada. |
| Prioridade | Alta |
| Técnica de teste | Partição de equivalência |
| Pré-condições | Fastify de teste e PostgreSQL hera_test com sete migrations aplicadas. |
| Massa de teste | Episódio 88, exames A e B, uma revisão anterior. |
| Passos | Associar referências inválidas ou desatualizadas e depois salvar as válidas. |
| Resultado esperado | Recusar seleção obsoleta e aceitar vínculos atuais. |
| Resultado obtido | Entradas inválidas retornaram 409 e a jornada válida iniciou na versão 1. |
| Status | ✅ Aprovado |
| Evidências | [PostgreSQL · SUS 11](../evidencias/hera-sus/integracao.txt#L45) |
| Teste automatizado | [backend/tests/integration.test.ts](../../backend/tests/integration.test.ts) |

</details>

<a id="ct-sus-016"></a>
<details>
<summary>✅ CT-SUS-016 · Segunda conta</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar segunda conta em Privacidade. |
| Prioridade | Alta |
| Técnica de teste | Partição de equivalência |
| Pré-condições | Fastify de teste e PostgreSQL hera_test com sete migrations aplicadas. |
| Massa de teste | Jornada de A e sessão de B. |
| Passos | Reutilizar vínculos, abrir detalhe, arquivar e listar com B. |
| Resultado esperado | Impedir acesso e alteração. |
| Resultado obtido | Vínculos e mudança recusados, detalhe 404 e lista vazia. |
| Status | ✅ Aprovado |
| Evidências | [PostgreSQL · SUS 11](../evidencias/hera-sus/integracao.txt#L45) |
| Teste automatizado | [backend/tests/integration.test.ts](../../backend/tests/integration.test.ts) |

</details>

<a id="ct-sus-017"></a>
<details>
<summary>✅ CT-SUS-017 · Edição concorrente e histórico</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar edição concorrente e histórico em Jornada. |
| Prioridade | Alta |
| Técnica de teste | Partição de equivalência |
| Pré-condições | Fastify de teste e PostgreSQL hera_test com sete migrations aplicadas. |
| Massa de teste | Versão inicial de uma jornada. |
| Passos | Alterar título e reenviar a versão anterior. |
| Resultado esperado | Incrementar uma vez sem perder a edição. |
| Resultado obtido | Versão 2, duas alterações, título Editada e conflito 409. |
| Status | ✅ Aprovado |
| Evidências | [PostgreSQL · SUS 11](../evidencias/hera-sus/integracao.txt#L45) |
| Teste automatizado | [backend/tests/integration.test.ts](../../backend/tests/integration.test.ts) |

</details>

<a id="ct-sus-018"></a>
<details>
<summary>✅ CT-SUS-018 · Estabilidade após reordenação</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar estabilidade após reordenação em Vision. |
| Prioridade | Alta |
| Técnica de teste | Partição de equivalência |
| Pré-condições | Fastify de teste e PostgreSQL hera_test com sete migrations aplicadas. |
| Massa de teste | Dois exames e um acompanhamento anterior. |
| Passos | Inverter os exames mantendo UUIDs e reler jornada e estado. |
| Resultado esperado | Preservar a associação com o exame B e o acompanhamento anterior. |
| Resultado obtido | A chave vinculada acompanhou a nova posição e o acompanhamento permaneceu igual. |
| Status | ✅ Aprovado |
| Evidências | [PostgreSQL · SUS 11](../evidencias/hera-sus/integracao.txt#L45) |
| Teste automatizado | [backend/tests/integration.test.ts](../../backend/tests/integration.test.ts) |

</details>

<a id="ct-sus-019"></a>
<details>
<summary>✅ CT-SUS-019 · Isolamento entre jornadas</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar isolamento entre jornadas em Etapas. |
| Prioridade | Alta |
| Técnica de teste | Transição de estados |
| Pré-condições | Fastify de teste e PostgreSQL hera_test com sete migrations aplicadas. |
| Massa de teste | Duas jornadas de A e conta B. |
| Passos | Tentar criar com B, usar realização invertida e editar etapa pela outra jornada. |
| Resultado esperado | Rejeitar alterações e preservar a jornada independente. |
| Resultado obtido | Respostas 409, 400 e 404. A outra jornada manteve a versão 1. |
| Status | ✅ Aprovado |
| Evidências | [PostgreSQL · SUS 12](../evidencias/hera-sus/integracao.txt#L46) |
| Teste automatizado | [backend/tests/integration.test.ts](../../backend/tests/integration.test.ts) |

</details>

<a id="ct-sus-020"></a>
<details>
<summary>✅ CT-SUS-020 · Atendimento e novo pedido</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar atendimento e novo pedido em Espera. |
| Prioridade | Alta |
| Técnica de teste | Transição de estados |
| Pré-condições | Fastify de teste e PostgreSQL hera_test com sete migrations aplicadas. |
| Massa de teste | Consulta de 28/02 a 01/03/2024 e um exame solicitado. |
| Passos | Registrar atendimento, vincular exame e ler indicadores nas duas contas. |
| Resultado esperado | Encerrar a espera da consulta e manter o exame aberto sem notas no painel. |
| Resultado obtido | Dois dias para a consulta, um realizado, um aguardando, nenhum detalhe privado no item aberto e zero pedidos na outra conta. |
| Status | ✅ Aprovado |
| Evidências | [PostgreSQL · SUS 12](../evidencias/hera-sus/integracao.txt#L46) |
| Teste automatizado | [backend/tests/integration.test.ts](../../backend/tests/integration.test.ts) |

</details>

<a id="ct-sus-021"></a>
<details>
<summary>✅ CT-SUS-021 · Origem vinculada</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar origem vinculada em Etapas. |
| Prioridade | Alta |
| Técnica de teste | Transição de estados |
| Pré-condições | Fastify de teste e PostgreSQL hera_test com sete migrations aplicadas. |
| Massa de teste | Consulta realizada e pedido de exame. |
| Passos | Vincular a outra jornada, repetir na correta e tentar desfazer a realização da origem. |
| Resultado esperado | Restringir o vínculo à jornada e preservar a ordem. |
| Resultado obtido | Duas operações foram recusadas com 400 e a válida preservou o identificador da origem. |
| Status | ✅ Aprovado |
| Evidências | [PostgreSQL · SUS 12](../evidencias/hera-sus/integracao.txt#L46) |
| Teste automatizado | [backend/tests/integration.test.ts](../../backend/tests/integration.test.ts) |

</details>

<a id="ct-sus-022"></a>
<details>
<summary>✅ CT-SUS-022 · Arquivamento sem perda</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar arquivamento sem perda em Jornada. |
| Prioridade | Alta |
| Técnica de teste | Transição de estados |
| Pré-condições | Fastify de teste e PostgreSQL hera_test com sete migrations aplicadas. |
| Massa de teste | Jornada com duas etapas. |
| Passos | Arquivar, tentar acrescentar etapa, consultar espera e detalhes. |
| Resultado esperado | Retirar do painel e preservar histórico de etapas. |
| Resultado obtido | Alteração bloqueada com 409, espera vazia e duas etapas preservadas. |
| Status | ✅ Aprovado |
| Evidências | [PostgreSQL · SUS 12](../evidencias/hera-sus/integracao.txt#L46) |
| Teste automatizado | [backend/tests/integration.test.ts](../../backend/tests/integration.test.ts) |

</details>

<a id="ct-sus-023"></a>
<details>
<summary>✅ CT-SUS-023 · Paginação</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar paginação em Jornada. |
| Prioridade | Alta |
| Técnica de teste | Valores limite |
| Pré-condições | Fastify de teste e PostgreSQL hera_test com sete migrations aplicadas. |
| Massa de teste | Onze jornadas da mesma titular. |
| Passos | Consultar página zero e página dois. |
| Resultado esperado | Recusar zero e entregar só o último item na segunda página. |
| Resultado obtido | Página zero retornou 400 e a segunda continha um item. |
| Status | ✅ Aprovado |
| Evidências | [PostgreSQL · SUS 13](../evidencias/hera-sus/integracao.txt#L47) |
| Teste automatizado | [backend/tests/integration.test.ts](../../backend/tests/integration.test.ts) |

</details>

<a id="ct-sus-024"></a>
<details>
<summary>✅ CT-SUS-024 · Informações adicionais</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar informações adicionais em Care. |
| Prioridade | Alta |
| Técnica de teste | Valores limite |
| Pré-condições | Fastify de teste e PostgreSQL hera_test com sete migrations aplicadas. |
| Massa de teste | Alergia e informação relevante sintéticas. |
| Passos | Enviar os campos ao resumo do Care. |
| Resultado esperado | Incluir ambos no texto para revisão. |
| Resultado obtido | O resumo continha os dois textos informados. |
| Status | ✅ Aprovado |
| Evidências | [PostgreSQL · SUS 13](../evidencias/hera-sus/integracao.txt#L47) |
| Teste automatizado | [backend/tests/integration.test.ts](../../backend/tests/integration.test.ts) |

</details>

<a id="ct-sus-025"></a>
<details>
<summary>✅ CT-SUS-025 · Busca manual e campos ausentes</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar busca manual e campos ausentes em Localiza. |
| Prioridade | Alta |
| Técnica de teste | Cenário de uso |
| Pré-condições | Pilha isolada em 3300, Electron, conta sintética e IA local desligada. |
| Massa de teste | SP, Cidade Teste e unidade sem coordenadas ou endereço. |
| Passos | Tentar município inexistente e depois buscar o cadastrado. |
| Resultado esperado | Explicar o erro e omitir campos ausentes. |
| Resultado obtido | O erro apareceu e a unidade incompleta ficou sem telefone, turno ou rota. |
| Status | ✅ Aprovado |
| Evidências | [Cypress · SUS 14](../evidencias/hera-sus/sus.txt#L24) |
| Teste automatizado | [cypress/e2e/sus.cy.js](../../cypress/e2e/sus.cy.js) |

</details>

<a id="ct-sus-026"></a>
<details>
<summary>✅ CT-SUS-026 · Permissão de localização</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar permissão de localização em Localiza. |
| Prioridade | Alta |
| Técnica de teste | Cenário de uso |
| Pré-condições | Pilha isolada em 3300, Electron, conta sintética e IA local desligada. |
| Massa de teste | GPS simulado com recusa, autorização e coordenadas digitadas com vírgula. |
| Passos | Conferir que o GPS ainda não foi chamado, solicitar, negar, autorizar, limpar e calcular manualmente. |
| Resultado esperado | Manter a busca após a negativa e aceitar entrada manual. |
| Resultado obtido | O GPS aguardou ação. A recusa foi informada, a autorização exibiu zero km, a limpeza retirou a distância e o cálculo manual indicou 10,3 km. |
| Status | ✅ Aprovado |
| Evidências | [Cypress · SUS 14](../evidencias/hera-sus/sus.txt#L24) |
| Teste automatizado | [cypress/e2e/sus.cy.js](../../cypress/e2e/sus.cy.js) |

</details>

<a id="ct-sus-027"></a>
<details>
<summary>✅ CT-SUS-027 · Mapa, rota e favorito</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar mapa, rota e favorito em Localiza. |
| Prioridade | Alta |
| Técnica de teste | Cenário de uso |
| Pré-condições | Pilha isolada em 3300, Electron, conta sintética e IA local desligada. |
| Massa de teste | UBS e CAPS com filtros combinados. |
| Passos | Filtrar até esvaziar, voltar a UBS, abrir o mapa, selecionar marcador e favoritar. |
| Resultado esperado | Exibir estado vazio e gerar link somente com destino público. |
| Resultado obtido | A URL continha apenas api e destination. A ação passou a Remover dos favoritos com resposta simulada. |
| Status | ✅ Aprovado |
| Evidências | [Cypress · SUS 14](../evidencias/hera-sus/sus.txt#L24) |
| Teste automatizado | [cypress/e2e/sus.cy.js](../../cypress/e2e/sus.cy.js) |

</details>

<a id="ct-sus-028"></a>
<details>
<summary>✅ CT-SUS-028 · Catálogo indisponível</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar catálogo indisponível em Localiza. |
| Prioridade | Alta |
| Técnica de teste | Cenário de uso |
| Pré-condições | Pilha isolada em 3300, Electron, conta sintética e IA local desligada. |
| Massa de teste | Conta nova e resposta 503 simulada. |
| Passos | Abrir SUS, solicitar catálogo e fechar o aviso. |
| Resultado esperado | Mostrar estado inicial e falha recuperável. |
| Resultado obtido | A tela mostrou Comece quando precisar e Catálogo indisponível. Direitos continuaram acessíveis. |
| Status | ✅ Aprovado |
| Evidências | [Cypress · SUS 15](../evidencias/hera-sus/sus.txt#L25) |
| Teste automatizado | [cypress/e2e/sus.cy.js](../../cypress/e2e/sus.cy.js) |

</details>

<a id="ct-sus-029"></a>
<details>
<summary>✅ CT-SUS-029 · Acesso sem credenciais</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar acesso sem credenciais em Direitos. |
| Prioridade | Média |
| Técnica de teste | Cenário de uso |
| Pré-condições | Pilha isolada em 3300, Electron, conta sintética e IA local desligada. |
| Massa de teste | Seção de programas na aplicação. |
| Passos | Inspecionar links e campos sem navegar para fora. |
| Resultado esperado | Mostrar oito links oficiais com proteção de referenciador, sem pedir login. |
| Resultado obtido | Oito endereços do Ministério com noreferrer e nenhum campo de entrada. |
| Status | ✅ Aprovado |
| Evidências | [Cypress · SUS 15](../evidencias/hera-sus/sus.txt#L25) |
| Teste automatizado | [cypress/e2e/sus.cy.js](../../cypress/e2e/sus.cy.js) |

</details>

<a id="ct-sus-030"></a>
<details>
<summary>✅ CT-SUS-030 · Cadastro e checklist</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar cadastro e checklist em Jornada. |
| Prioridade | Alta |
| Técnica de teste | Transição de estados |
| Pré-condições | Pilha isolada em 3300, Electron, conta sintética e IA local desligada. |
| Massa de teste | Título, especialidade, unidade e tarefa Levar lista. |
| Passos | Criar jornada, editar título e marcar tarefa. |
| Resultado esperado | Mostrar a mudança no cartão. |
| Resultado obtido | O item passou de Pendente a Concluído e o título revisado foi recuperado. |
| Status | ✅ Aprovado |
| Evidências | [Cypress · SUS 16](../evidencias/hera-sus/sus.txt#L26) |
| Teste automatizado | [cypress/e2e/sus.cy.js](../../cypress/e2e/sus.cy.js) |

</details>

<a id="ct-sus-031"></a>
<details>
<summary>✅ CT-SUS-031 · Consulta agendada</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar consulta agendada em Espera. |
| Prioridade | Alta |
| Técnica de teste | Transição de estados |
| Pré-condições | Pilha isolada em 3300, Electron, conta sintética e IA local desligada. |
| Massa de teste | Pedido em 28/02, lembrete em 29/02 e agenda em 01/03 de 2024. |
| Passos | Registrar etapa e consultar Minha espera. |
| Resultado esperado | Manter a etapa em acompanhamento e exibir os dados preenchidos. |
| Resultado obtido | A situação foi Agendado e o painel mostrou solicitação, lembrete e unidade. |
| Status | ✅ Aprovado |
| Evidências | [Cypress · SUS 16](../evidencias/hera-sus/sus.txt#L26) |
| Teste automatizado | [cypress/e2e/sus.cy.js](../../cypress/e2e/sus.cy.js) |

</details>

<a id="ct-sus-032"></a>
<details>
<summary>✅ CT-SUS-032 · Registro e criação de retorno</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar registro e criação de retorno em Pós-consulta. |
| Prioridade | Alta |
| Técnica de teste | Transição de estados |
| Pré-condições | Pilha isolada em 3300, Electron, conta sintética e IA local desligada. |
| Massa de teste | Orientações, pedido, encaminhamento, medicamento, pendência e retorno em 08/03. |
| Passos | Registrar realização, preencher os relatos, criar e salvar o retorno. |
| Resultado esperado | Usar o relato e sugerir a data informada na etapa vinculada. |
| Resultado obtido | A tela exibiu Realizado e o medicamento informado. O retorno trouxe 08/03 e referência à consulta. |
| Status | ✅ Aprovado |
| Evidências | [Cypress · SUS 16](../evidencias/hera-sus/sus.txt#L26) |
| Teste automatizado | [cypress/e2e/sus.cy.js](../../cypress/e2e/sus.cy.js) |

</details>

<a id="ct-sus-033"></a>
<details>
<summary>✅ CT-SUS-033 · Finalização, arquivo e reabertura</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar finalização, arquivo e reabertura em Jornada. |
| Prioridade | Alta |
| Técnica de teste | Transição de estados |
| Pré-condições | Pilha isolada em 3300, Electron, conta sintética e IA local desligada. |
| Massa de teste | Jornada revisada com atendimento concluído. |
| Passos | Finalizar, arquivar, recarregar, abrir Arquivadas e reabrir. |
| Resultado esperado | Manter o título e permitir nova etapa após reabertura. |
| Resultado obtido | As duas situações foram exibidas e Registrar etapa voltou após reabrir. |
| Status | ✅ Aprovado |
| Evidências | [Cypress · SUS 16](../evidencias/hera-sus/sus.txt#L26) |
| Teste automatizado | [cypress/e2e/sus.cy.js](../../cypress/e2e/sus.cy.js) |

</details>

<a id="ct-sus-034"></a>
<details>
<summary>✅ CT-SUS-034 · Seleção mínima</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar seleção mínima em Passaporte. |
| Prioridade | Alta |
| Técnica de teste | Cenário de uso |
| Pré-condições | Pilha isolada em 3300, Electron, conta sintética e IA local desligada. |
| Massa de teste | Um episódio e um exame selecionados entre registros sintéticos. |
| Passos | Abrir a jornada salva e revisar a seleção no Passaporte. |
| Resultado esperado | Marcar só os vínculos escolhidos. |
| Resultado obtido | Dois registros associados, outros dois e observações desmarcados. |
| Status | ✅ Aprovado |
| Evidências | [Cypress · SUS 17](../evidencias/hera-sus/sus.txt#L27) |
| Teste automatizado | [cypress/e2e/sus.cy.js](../../cypress/e2e/sus.cy.js) |

</details>

<a id="ct-sus-035"></a>
<details>
<summary>✅ CT-SUS-035 · Preparação sem Ollama</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar preparação sem ollama em Care. |
| Prioridade | Alta |
| Técnica de teste | Cenário de uso |
| Pré-condições | Pilha isolada em 3300, Electron, conta sintética e IA local desligada. |
| Massa de teste | Frequência, intensidade zero, duração, impacto, medicamento, alergia e pergunta. |
| Passos | Selecionar os campos e gerar resumo editável. |
| Resultado esperado | Preservar os valores escolhidos e excluir os demais. |
| Resultado obtido | A prévia continha a seleção, incluindo intensidade zero e duração de duas horas, sem os marcadores privados. |
| Status | ✅ Aprovado |
| Evidências | [Cypress · SUS 17](../evidencias/hera-sus/sus.txt#L27) |
| Teste automatizado | [cypress/e2e/sus.cy.js](../../cypress/e2e/sus.cy.js) |

</details>

<a id="ct-sus-036"></a>
<details>
<summary>✅ CT-SUS-036 · Revisão e PDF</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar revisão e pdf em Passaporte. |
| Prioridade | Alta |
| Técnica de teste | Cenário de uso |
| Pré-condições | Pilha isolada em 3300, Electron, conta sintética e IA local desligada. |
| Massa de teste | Rascunho com alergia e nota privada fora da seleção. |
| Passos | Acrescentar REVISAOSUS, baixar e ler o conteúdo do arquivo. |
| Resultado esperado | Exportar a revisão e omitir a nota. |
| Resultado obtido | O PDF continha a edição e a alergia e omitiu SEGREDO. |
| Status | ✅ Aprovado |
| Evidências | [Cypress · SUS 17](../evidencias/hera-sus/sus.txt#L27) |
| Teste automatizado | [cypress/e2e/sus.cy.js](../../cypress/e2e/sus.cy.js) |

</details>

<a id="ct-sus-037"></a>
<details>
<summary>✅ CT-SUS-037 · Consentimento específico</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar consentimento específico em HERA AI. |
| Prioridade | Alta |
| Técnica de teste | Cenário de uso |
| Pré-condições | Pilha isolada em 3300, Electron, conta sintética e IA local desligada. |
| Massa de teste | Mesma jornada com dois vínculos. |
| Passos | Abrir Preparar com HERA AI e conferir a seleção. |
| Resultado esperado | Abrir o objetivo consulta com os vínculos sem consentimento prévio. |
| Resultado obtido | Os dois itens vinculados estavam marcados, os demais e o consentimento ficaram desmarcados. |
| Status | ✅ Aprovado |
| Evidências | [Cypress · SUS 17](../evidencias/hera-sus/sus.txt#L27) |
| Teste automatizado | [cypress/e2e/sus.cy.js](../../cypress/e2e/sus.cy.js) |

</details>

<a id="ct-sus-038"></a>
<details>
<summary>✅ CT-SUS-038 · Paletas e larguras</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar paletas e larguras em Interface. |
| Prioridade | Alta |
| Técnica de teste | Valores limite |
| Pré-condições | Pilha isolada em 3300, Electron, conta sintética e IA local desligada. |
| Massa de teste | Quatro temas em 360, 390, 430, 768 e 1280 px. |
| Passos | Medir largura da página, cartões e menu na linha do tempo e no painel. |
| Resultado esperado | Evitar rolagem horizontal indevida. |
| Resultado obtido | As verificações de largura passaram nas 20 combinações em cada tela. Os títulos e o retorno na paleta vinho usaram a cor clara prevista. |
| Status | ✅ Aprovado |
| Evidências | [Cypress · SUS 18](../evidencias/hera-sus/sus.txt#L28) |
| Teste automatizado | [cypress/e2e/sus.cy.js](../../cypress/e2e/sus.cy.js) |

</details>

<a id="ct-sus-039"></a>
<details>
<summary>✅ CT-SUS-039 · Acompanhamento rápido</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar acompanhamento rápido em Legado. |
| Prioridade | Alta |
| Técnica de teste | Transição de estados |
| Pré-condições | Pilha isolada em 3300, Electron, conta sintética e IA local desligada. |
| Massa de teste | Registro anterior sem data de solicitação inequívoca. |
| Passos | Usar como início de jornada, conferir espera e recarregar. |
| Resultado esperado | Manter os dois registros sem deduzir solicitação. |
| Resultado obtido | O título apareceu nos dois locais e Minha espera ficou sem solicitações. |
| Status | ✅ Aprovado |
| Evidências | [Cypress · SUS 19](../evidencias/hera-sus/sus.txt#L29) |
| Teste automatizado | [cypress/e2e/sus.cy.js](../../cypress/e2e/sus.cy.js) |

</details>
