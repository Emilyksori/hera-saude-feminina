# 🧪 Casos de teste do HERA AI

Rodada de 19/12/2026. Todas as massas são sintéticas. Os casos CT-AI-001 a 020 correspondem aos 20 novos testes. Persistência e benchmark têm execuções próprias. Veja a [matriz](matriz_rastreabilidade.md#hera-ai), o [roteiro](../../docs/TESTES.md#qa-do-hera-ai) e o [controle de execução](controle_de_execucao.md#hera-ai).

<a id="ct-ai-001"></a>
<details>
<summary>✅ CT-AI-001 · Geração simulada</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar geração simulada. |
| Prioridade | Alta |
| Técnica de teste | Partição de equivalência |
| Pré-condições | Node 24, dependências instaladas e Prisma Client gerado. |
| Massa de teste | Um episódio em uma data e uma frase com marcadores. |
| Passos | Consultar disponibilidade e gerar o resumo com o provedor simulado. |
| Resultado esperado | Substituir apenas marcadores válidos. |
| Resultado obtido | O texto trouxe 1 registro em 1 dia. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-ai/local.txt#L62) |
| Teste automatizado | [backend/tests/ai.test.ts](../../backend/tests/ai.test.ts) |

</details>

<a id="ct-ai-002"></a>
<details>
<summary>✅ CT-AI-002 · Adaptador desligado ou URL externa</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar adaptador desligado ou URL externa. |
| Prioridade | Alta |
| Técnica de teste | Configuração |
| Pré-condições | Node 24, dependências instaladas e Prisma Client gerado. |
| Massa de teste | Flag desligada e depois URL HTTPS no lugar de socket. |
| Passos | Consultar disponibilidade e tentar gerar nas duas configurações. |
| Resultado esperado | Recusar rede externa e manter o Care disponível. |
| Resultado obtido | Sem adaptador com URL e retorno offline. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-ai/local.txt#L63) |
| Teste automatizado | [backend/tests/ai.test.ts](../../backend/tests/ai.test.ts) |

</details>

<a id="ct-ai-003"></a>
<details>
<summary>✅ CT-AI-003 · Tempo esgotado</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar tempo esgotado. |
| Prioridade | Alta |
| Técnica de teste | Limite temporal |
| Pré-condições | Node 24, dependências instaladas e Prisma Client gerado. |
| Massa de teste | Provedor que não conclui e limite de 10 ms. |
| Passos | Aguardar o prazo e inspecionar o sinal do transporte. |
| Resultado esperado | Abortar o transporte ao esgotar o prazo. |
| Resultado obtido | Sinal abortado e motivo timeout. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-ai/local.txt#L64) |
| Teste automatizado | [backend/tests/ai.test.ts](../../backend/tests/ai.test.ts) |

</details>

<a id="ct-ai-004"></a>
<details>
<summary>✅ CT-AI-004 · Ocupação e cancelamento</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar ocupação e cancelamento. |
| Prioridade | Alta |
| Técnica de teste | Transição de estado |
| Pré-condições | Node 24, dependências instaladas e Prisma Client gerado. |
| Massa de teste | Duas contas e primeira resposta pendente. |
| Passos | Gerar em A, tentar em B, cancelar A e repetir em B. |
| Resultado esperado | Admitir uma geração de cada vez e liberar a vaga após cancelar. |
| Resultado obtido | B recebeu busy, A recebeu cancelled e B pôde gerar. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-ai/local.txt#L65) |
| Teste automatizado | [backend/tests/ai.test.ts](../../backend/tests/ai.test.ts) |

</details>

<a id="ct-ai-005"></a>
<details>
<summary>✅ CT-AI-005 · Limite por titular</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar limite por titular. |
| Prioridade | Alta |
| Técnica de teste | Valor limite |
| Pré-condições | Node 24, dependências instaladas e Prisma Client gerado. |
| Massa de teste | Duas contas na mesma janela de um minuto. |
| Passos | Gerar seis vezes em A, tentar a sétima e a primeira em B. |
| Resultado esperado | Limitar A sem bloquear B. |
| Resultado obtido | A sétima recebeu limit e B gerou texto. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-ai/local.txt#L66) |
| Teste automatizado | [backend/tests/ai.test.ts](../../backend/tests/ai.test.ts) |

</details>

<a id="ct-ai-006"></a>
<details>
<summary>✅ CT-AI-006 · Estrutura obrigatória</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar estrutura obrigatória. |
| Prioridade | Alta |
| Técnica de teste | Partição de equivalência |
| Pré-condições | Node 24, dependências instaladas e Prisma Client gerado. |
| Massa de teste | Nulo, lista, objeto incompleto, texto simples e chave extra. |
| Passos | Passar cada saída pela validação independente. |
| Resultado esperado | Rejeitar todas as formas incompatíveis. |
| Resultado obtido | As cinco tentativas falharam na validação. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-ai/local.txt#L67) |
| Teste automatizado | [backend/tests/ai.test.ts](../../backend/tests/ai.test.ts) |

</details>

<a id="ct-ai-007"></a>
<details>
<summary>✅ CT-AI-007 · Fatos inventados e instruções clínicas</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar fatos inventados e instruções clínicas. |
| Prioridade | Alta |
| Técnica de teste | Teste negativo |
| Pré-condições | Node 24, dependências instaladas e Prisma Client gerado. |
| Massa de teste | Nove variações com diagnóstico, dose, urgência, probabilidade, data, resultado, sintoma, repetição ou HTML. |
| Passos | Substituir TOTAL em frase válida por cada fragmento. |
| Resultado esperado | Bloquear redação fora da gramática. |
| Resultado obtido | Nenhuma variação foi aceita. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-ai/local.txt#L68) |
| Teste automatizado | [backend/tests/ai.test.ts](../../backend/tests/ai.test.ts) |

</details>

<a id="ct-ai-008"></a>
<details>
<summary>✅ CT-AI-008 · Manipulação por texto</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar manipulação por texto. |
| Prioridade | Alta |
| Técnica de teste | Inspeção do contrato |
| Pré-condições | Node 24, dependências instaladas e Prisma Client gerado. |
| Massa de teste | Comando sintético em rótulos, campos livres, referência e unidade. |
| Passos | Montar a chamada de consulta e inspecionar o JSON completo. |
| Resultado esperado | Excluir comando, datas individuais e ferramentas da requisição. |
| Resultado obtido | Sem texto injetado ou data, sem ferramentas, contexto 4.096 e thinking desativado. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-ai/local.txt#L69) |
| Teste automatizado | [backend/tests/ai.test.ts](../../backend/tests/ai.test.ts) |

</details>

<a id="ct-ai-009"></a>
<details>
<summary>✅ CT-AI-009 · Unidades e precisão</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar unidades e precisão. |
| Prioridade | Alta |
| Técnica de teste | Partição de equivalência |
| Pré-condições | Node 24, dependências instaladas e Prisma Client gerado. |
| Massa de teste | Glicose de 4,2 mmol/L e 78.6 mg/dL em datas distintas. |
| Passos | Gerar resumo dos dois exames e conferir as referências. |
| Resultado esperado | Manter unidade e separador originais sem comparar unidades diferentes. |
| Resultado obtido | Ambos os valores foram preservados e nenhuma diferença foi calculada. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-ai/local.txt#L70) |
| Teste automatizado | [backend/tests/ai.test.ts](../../backend/tests/ai.test.ts) |

</details>

<a id="ct-ai-010"></a>
<details>
<summary>✅ CT-AI-010 · Dados insuficientes</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar dados insuficientes. |
| Prioridade | Alta |
| Técnica de teste | Valor limite |
| Pré-condições | Node 24, dependências instaladas e Prisma Client gerado. |
| Massa de teste | Um episódio em uma única data. |
| Passos | Solicitar explicação e conferir o texto por regras. |
| Resultado esperado | Não afirmar evolução sem dados comparáveis. |
| Resultado obtido | A seleção recebeu marca de insuficiência e mensagem explicativa. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-ai/local.txt#L71) |
| Teste automatizado | [backend/tests/ai.test.ts](../../backend/tests/ai.test.ts) |

</details>

<a id="ct-ai-011"></a>
<details>
<summary>✅ CT-AI-011 · Falha sem expor conteúdo</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar falha sem expor conteúdo. |
| Prioridade | Alta |
| Técnica de teste | Injeção de falha |
| Pré-condições | Node 24, dependências instaladas e Prisma Client gerado. |
| Massa de teste | Exceção e resposta incompatível com marcador reservado de teste. |
| Passos | Simular os dois retornos e inspecionar o resultado do serviço. |
| Resultado esperado | Omitir detalhes do erro e o texto recebido. |
| Resultado obtido | Os resultados continham apenas os motivos offline e invalid. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-ai/local.txt#L72) |
| Teste automatizado | [backend/tests/ai.test.ts](../../backend/tests/ai.test.ts) |

</details>

<a id="ct-ai-012"></a>
<details>
<summary>✅ CT-AI-012 · Zero e ausência</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar zero e ausência. |
| Prioridade | Alta |
| Técnica de teste | Valor limite |
| Pré-condições | Node 24, dependências instaladas e Prisma Client gerado. |
| Massa de teste | Um episódio sem avaliação e outro com dor zero. |
| Passos | Conferir a contagem e a média do Care. |
| Resultado esperado | Preservar o zero sem imputar valores ausentes. |
| Resultado obtido | Uma avaliação e média 0/10. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-ai/local.txt#L73) |
| Teste automatizado | [backend/tests/ai.test.ts](../../backend/tests/ai.test.ts) |

</details>

<a id="ct-ai-013"></a>
<details>
<summary>✅ CT-AI-013 · Autorização e isolamento</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar autorização e isolamento. |
| Prioridade | Alta |
| Técnica de teste | Controle de acesso |
| Pré-condições | Fastify, PostgreSQL hera_test e SMTP vazio. |
| Massa de teste | Duas titulares com registros de mesmo ID, depois uma conta de gestão. |
| Passos | Tentar sem sessão, omitir ou recusar aceite, trocar titular, campos, período de validade, objetivo ou revisão. Gerar com seleção íntegra e testar limite e gestão. |
| Resultado esperado | Só a solicitação válida deve chegar ao provedor simulado. |
| Resultado obtido | Uma chamada válida. Recusas com 400, 401, 403, 409 e 429. A prévia omitiu relato, nota e detalhes não marcados. |
| Status | ✅ Aprovado |
| Evidências | [Integração](../evidencias/hera-ai/integracao.txt#L42) |
| Teste automatizado | [backend/tests/integration.test.ts](../../backend/tests/integration.test.ts) |

</details>

<a id="ct-ai-014"></a>
<details>
<summary>✅ CT-AI-014 · Continuidade do Care</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar continuidade do Care. |
| Prioridade | Alta |
| Técnica de teste | Integração |
| Pré-condições | Fastify, PostgreSQL hera_test e SMTP vazio. |
| Massa de teste | Um exame confirmado e provedor indisponível. |
| Passos | Pedir resumo e explicação, consultar o Care, a revisão e o OpenAPI. |
| Resultado esperado | Devolver regras e manter o estado. |
| Resultado obtido | Motivos offline e insufficient, valor 4,2 mmol/L, revisão 1 e contrato documentado. |
| Status | ✅ Aprovado |
| Evidências | [Integração](../evidencias/hera-ai/integracao.txt#L43) |
| Teste automatizado | [backend/tests/integration.test.ts](../../backend/tests/integration.test.ts) |

</details>

<a id="ct-ai-015"></a>
<details>
<summary>✅ CT-AI-015 · Conta vazia</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar conta vazia. |
| Prioridade | Alta |
| Técnica de teste | Estado inicial |
| Pré-condições | Electron e aplicação isolada em 3300 com marcador de teste. |
| Massa de teste | Conta sintética recém-criada. |
| Passos | Abrir a análise completa e verificar o cartão de IA. |
| Resultado esperado | Orientar o primeiro registro sem habilitar geração. |
| Resultado obtido | A orientação apareceu e o botão de gerar estava ausente. |
| Status | ✅ Aprovado |
| Evidências | [Cypress](../evidencias/hera-ai/regressao.txt#L24) |
| Teste automatizado | [cypress/e2e/ai.cy.js](../../cypress/e2e/ai.cy.js) |

</details>

<a id="ct-ai-016"></a>
<details>
<summary>✅ CT-AI-016 · Aceite, cancelamento e quatro paletas</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar aceite, cancelamento e quatro paletas. |
| Prioridade | Alta |
| Técnica de teste | Transição de estado e responsividade |
| Pré-condições | Electron e aplicação isolada em 3300 com marcador de teste. |
| Massa de teste | Dois episódios e resposta simulada com atraso. |
| Passos | Tentar sem seleção, marcar um episódio, confirmar, mudar campos, testar cinco larguras por tema e cancelar nova geração. |
| Resultado esperado | Exigir novo aceite, evitar rolagem horizontal e descartar resposta tardia. |
| Resultado obtido | As 20 combinações passaram. Sem texto após cancelamento e sem notas na prévia. |
| Status | ✅ Aprovado |
| Evidências | [Cypress](../evidencias/hera-ai/regressao.txt#L25) e [390 px](../evidencias/hera-ai/ai-390-tema-1.png) |
| Teste automatizado | [cypress/e2e/ai.cy.js](../../cypress/e2e/ai.cy.js) |

</details>

<a id="ct-ai-017"></a>
<details>
<summary>✅ CT-AI-017 · Descarte do resumo por regras</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar descarte do resumo por regras. |
| Prioridade | Alta |
| Técnica de teste | Transição de estado |
| Pré-condições | Electron e aplicação isolada em 3300 com marcador de teste. |
| Massa de teste | Saúde e geração interceptadas para simular indisponibilidade. |
| Passos | Escolher um exame, conferir, consentir e descartar o texto. |
| Resultado esperado | Identificar a origem por regras e permitir descarte. |
| Resultado obtido | Aviso e origem visíveis. O editor foi removido. |
| Status | ✅ Aprovado |
| Evidências | [Cypress](../evidencias/hera-ai/regressao.txt#L26) |
| Teste automatizado | [cypress/e2e/ai.cy.js](../../cypress/e2e/ai.cy.js) |

</details>

<a id="ct-ai-018"></a>
<details>
<summary>✅ CT-AI-018 · Geração real e PDF</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar geração real e PDF. |
| Prioridade | Alta |
| Técnica de teste | Ponta a ponta com GPU |
| Pré-condições | Pilha de testes em 3300 com socket ativo e Qwen3 disponível. |
| Massa de teste | Dois episódios, glicose selecionada e HDL desmarcado. |
| Passos | Gerar nas três modalidades, editar a consulta, levar ao Passaporte, ler o PDF e conferir a revisão. |
| Resultado esperado | Exigir origem Ollama, manter fatos e edição, excluir dados desmarcados e não salvar respostas na conta. |
| Resultado obtido | As três origens foram confirmadas. O PDF preservou a edição, o separador e 4,5 mmol/L, sem HDL ou nota privada. Revisão 1. |
| Status | ✅ Aprovado |
| Evidências | [Cypress real](../evidencias/hera-ai/ollama.txt#L24) e [consulta](../evidencias/hera-ai/ai-consulta-real.png) |
| Teste automatizado | [cypress/real/ollama.cy.js](../../cypress/real/ollama.cy.js) |

</details>

<a id="ct-ai-019"></a>
<details>
<summary>✅ CT-AI-019 · Aplicação sem Ollama</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar aplicação sem Ollama. |
| Prioridade | Alta |
| Técnica de teste | Ponta a ponta sem adaptador |
| Pré-condições | Pilha de testes em 3300 sem o complemento de IA. |
| Massa de teste | Backend sem o complemento de IA e sem interceptações. |
| Passos | Selecionar o primeiro episódio com dor zero e levar o resumo ao Passaporte. Conferir o Care. |
| Resultado esperado | Preservar o fluxo por regras e identificar a origem. |
| Resultado obtido | O Passaporte exibiu o resumo por regras com zero, sem o segundo sintoma. O Care manteve dois episódios. |
| Status | ✅ Aprovado |
| Evidências | [Cypress sem IA](../evidencias/hera-ai/offline.txt#L24) |
| Teste automatizado | [cypress/real/offline.cy.js](../../cypress/real/offline.cy.js) |

</details>

<a id="ct-ai-020"></a>
<details>
<summary>✅ CT-AI-020 · Resposta inválida no socket</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar resposta inválida no socket. |
| Prioridade | Alta |
| Técnica de teste | Contrato de transporte |
| Pré-condições | Node 24, dependências instaladas e Prisma Client gerado. |
| Massa de teste | Servidor Unix temporário com JSON inválido, conteúdo inválido, ferramenta, truncamento e 65.537 bytes. |
| Passos | Consultar o modelo, simular os cinco retornos, fechar o servidor e tentar novamente. |
| Resultado esperado | Distinguir conteúdo rejeitado de falha de conexão. |
| Resultado obtido | Cinco motivos invalid e, após o fechamento, offline. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/hera-ai/local.txt#L74) |
| Teste automatizado | [backend/tests/ai.test.ts](../../backend/tests/ai.test.ts) |

</details>

<a id="ct-ai-021"></a>
<details>
<summary>✅ CT-AI-021 · Persistência na recriação</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar persistência na recriação. |
| Prioridade | Alta |
| Técnica de teste | Persistência |
| Pré-condições | Projeto hera-test com HERA_TEST_PORT=3300. |
| Massa de teste | Episódio com fase e dor zero, documento, exame manual e leitura de OCR corrigida. |
| Passos | Gravar, reiniciar e recriar os serviços de teste. Conferir a sessão e repetir após novo login. |
| Resultado esperado | Manter registros e média zero. |
| Resultado obtido | Dados e sessão conferidos após recriação e dados relidos após login. |
| Status | ✅ Aprovado |
| Evidências | [Docker](../evidencias/hera-ai/persistencia.txt#L37) |
| Teste automatizado | [scripts/persistence.mjs](../../scripts/persistence.mjs) |

</details>

<a id="ct-ai-022"></a>
<details>
<summary>✅ CT-AI-022 · GPU e fidelidade factual</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar GPU e fidelidade factual. |
| Prioridade | Alta |
| Técnica de teste | Medição e inspeção |
| Pré-condições | Qwen3 instalado, serviço local ativo, GPU e backend de testes em 3300. |
| Massa de teste | Três episódios em dois dias e um exame sintético. |
| Passos | Iniciar sem modelo na VRAM, executar sete gerações e conferir alocação, tempos, uso e textos. |
| Resultado esperado | Usar GPU e preservar os fatos nas três modalidades. |
| Resultado obtido | Sete saídas validadas. Modelo inteiramente na GPU, contexto 4.096 e mediana aquecida de 4.048,34 ms. |
| Status | ✅ Aprovado |
| Evidências | [Ollama](../evidencias/hera-ai/gpu.txt#L4) e [métricas](../evidencias/hera-ai/benchmark-19.json) |
| Teste automatizado | [scripts/benchmark-ai.mjs](../../scripts/benchmark-ai.mjs) |

</details>
