# 🧪 Casos de teste do HERA Vision

Rodada de 18/12/2026. Os dados são inteiramente sintéticos. Os intervalos do laudo de teste servem apenas para verificar a cópia literal de texto. Os arquivos em memória são gerados por [vision.js](../fixtures/vision.js). Consulte o [controle de execução](controle_de_execucao.md) e o [registro de bugs](bugs_encontrados.md).

<details>
<summary>✅ CT-OCR-001 · Laudo com vários resultados</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Extrair os metadados e os itens atuais. |
| Prioridade | Alta |
| Técnica de teste | Partição de equivalência |
| Pré-condições | Node 24, dependências instaladas e leitor local. |
| Massa de teste | [laudo.txt](../fixtures/laudo.txt) |
| Passos | Ler o texto, conferir as datas e contar os itens. |
| Resultado esperado | Sete resultados atuais, laboratório e datas distintas. |
| Resultado obtido | O parser encontrou sete linhas, Aurora Sintético, coleta em 10/12 e liberação em 11/12/2025. |
| Status | ✅ Aprovado |
| Evidências | [local](../evidencias/ocr/local.txt) |
| Referência ao teste automatizado | [backend/tests/unit.test.ts L42](../../backend/tests/unit.test.ts#L42) |

</details>

<details>
<summary>✅ CT-OCR-002 · Separadores decimais e unidades</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Manter o texto do número e a unidade correspondente. |
| Prioridade | Alta |
| Técnica de teste | Tabela de decisão |
| Pré-condições | Node 24, dependências instaladas e leitor local. |
| Massa de teste | [laudo.txt](../fixtures/laudo.txt) |
| Passos | Comparar os dois primeiros resultados com as linhas de entrada. |
| Resultado esperado | Preservar vírgula, ponto e caixa das unidades. |
| Resultado obtido | Foram mantidos 4,20 mmol/L e 123.45 mg/dL. |
| Status | ✅ Aprovado |
| Evidências | [local](../evidencias/ocr/local.txt) |
| Referência ao teste automatizado | [backend/tests/unit.test.ts L42](../../backend/tests/unit.test.ts#L42) |

</details>

<details>
<summary>✅ CT-OCR-003 · Marcadores, siglas e acentuação</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Cobrir os nomes iniciais e uma alternativa genérica. |
| Prioridade | Média |
| Técnica de teste | Classes de equivalência |
| Pré-condições | Node 24, dependências instaladas e leitor local. |
| Massa de teste | 23 rótulos, incluindo HbA1c, WBC, FT4 e Sódio |
| Passos | Executar a tabela de sinônimos e comparar o nome de cada marcador. |
| Resultado esperado | Reconhecer 22 marcadores previstos e Sódio. |
| Resultado obtido | As 23 comparações passaram. O TSH em duas linhas manteve µUI/mL. |
| Status | ✅ Aprovado |
| Evidências | [local](../evidencias/ocr/local.txt) |
| Referência ao teste automatizado | [backend/tests/unit.test.ts L55](../../backend/tests/unit.test.ts#L55) |

</details>

<details>
<summary>✅ CT-OCR-004 · Histórico, sinal e intervalo isolado</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Impedir a criação de medições a partir de faixas e colunas ambíguas. |
| Prioridade | Alta |
| Técnica de teste | Testes negativos |
| Pré-condições | Node 24, dependências instaladas e leitor local. |
| Massa de teste | Linhas com sinais, cabeçalhos de referência, datas inválidas e resultados anteriores |
| Passos | Processar cada entrada e conferir a lista e a data retornadas. |
| Resultado esperado | Não sugerir valores negativos como positivos nem históricos como atuais. |
| Resultado obtido | Os casos de sinal, referência e histórico não geraram candidatos. A data inválida ficou vazia. |
| Status | ✅ Aprovado |
| Evidências | [local](../evidencias/ocr/local.txt) |
| Referência ao teste automatizado | [backend/tests/unit.test.ts L84](../../backend/tests/unit.test.ts#L84) · [backend/tests/unit.test.ts L129](../../backend/tests/unit.test.ts#L129) |

</details>

<details>
<summary>✅ CT-OCR-005 · Referência presente ou ausente</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Evitar inventar uma faixa. |
| Prioridade | Alta |
| Técnica de teste | Tabela de decisão |
| Pré-condições | Node 24, dependências instaladas e leitor local. |
| Massa de teste | [laudo.txt](../fixtures/laudo.txt) |
| Passos | Comparar a faixa da glicose, o colesterol sem faixa e a linha após ferritina. |
| Resultado esperado | Vincular apenas referências fornecidas. |
| Resultado obtido | Foram lidas as faixas 3,1 a 5,5 e 10 a 200. A do colesterol ficou vazia. |
| Status | ✅ Aprovado |
| Evidências | [local](../evidencias/ocr/local.txt) |
| Referência ao teste automatizado | [backend/tests/unit.test.ts L42](../../backend/tests/unit.test.ts#L42) |

</details>

<details>
<summary>✅ CT-OCR-006 · PDF textual de duas páginas</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Validar o processamento local do laudo completo. |
| Prioridade | Alta |
| Técnica de teste | Cenário de ponta a ponta |
| Pré-condições | Pilha hera-test saudável, Cypress em Electron e conta sintética vazia. |
| Massa de teste | [laudo.pdf](../fixtures/laudo.pdf) |
| Passos | Importar o PDF e conferir quantidade, origem e página do último item. |
| Resultado esperado | Nove candidatos, nenhum previamente selecionado. |
| Resultado obtido | A tela mostrou 0 de 9 selecionados. O último candidato veio da segunda página. |
| Status | ✅ Aprovado |
| Evidências | [cypress](../evidencias/ocr/cypress.txt) |
| Referência ao teste automatizado | [cypress/e2e/vision.cy.js L65](../../cypress/e2e/vision.cy.js#L65) |

</details>

<details>
<summary>✅ CT-OCR-007 · PDF digitalizado</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar OCR sem camada de texto. |
| Prioridade | Alta |
| Técnica de teste | Partição de equivalência |
| Pré-condições | Pilha hera-test saudável, Cypress em Electron e conta sintética vazia. |
| Massa de teste | PDF com JPEG incorporado por reportPDF e photo |
| Passos | Importar a página rasterizada e abrir o primeiro item. |
| Resultado esperado | Ler o valor 85 por OCR. |
| Resultado obtido | A primeira sugestão apresentou origem OCR e valor 85. |
| Status | ✅ Aprovado |
| Evidências | [cypress](../evidencias/ocr/cypress.txt) |
| Referência ao teste automatizado | [cypress/e2e/vision.cy.js L150](../../cypress/e2e/vision.cy.js#L150) |

</details>

<details>
<summary>✅ CT-OCR-008 · Imagem inclinada</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar correção de inclinação. |
| Prioridade | Média |
| Técnica de teste | Transformação geométrica |
| Pré-condições | Pilha hera-test saudável, Cypress em Electron e conta sintética vazia. |
| Massa de teste | JPEG sintético com rotação de 6° |
| Passos | Selecionar a foto. Conferir indicador de alinhamento e valor. |
| Resultado esperado | Abrir uma página alinhada e manter o valor. |
| Resultado obtido | A prévia indicou alinhamento e a leitura retornou 85. |
| Status | ✅ Aprovado |
| Evidências | [cypress](../evidencias/ocr/cypress.txt) |
| Referência ao teste automatizado | [cypress/e2e/vision.cy.js L150](../../cypress/e2e/vision.cy.js#L150) |

</details>

<details>
<summary>✅ CT-OCR-009 · Página ilegível e conteúdo inválido</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Tratar entrada vazia ou disfarçada de imagem. |
| Prioridade | Alta |
| Técnica de teste | Teste negativo |
| Pré-condições | Pilha hera-test saudável, Cypress em Electron e conta sintética vazia. |
| Massa de teste | WEBP branco e arquivo .jpeg com bytes de texto |
| Passos | Carregar a página branca, fechar e importar o arquivo inválido. |
| Resultado esperado | Alertar incerteza na primeira entrada e recusar a segunda. |
| Resultado obtido | Zero resultados na página branca, formato inválido na falsa foto e nenhum documento persistido. |
| Status | ✅ Aprovado |
| Evidências | [cypress](../evidencias/ocr/cypress.txt) |
| Referência ao teste automatizado | [cypress/e2e/vision.cy.js L150](../../cypress/e2e/vision.cy.js#L150) |

</details>

<details>
<summary>✅ CT-OCR-010 · Correção e seleção obrigatória</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Separar a leitura original do valor aprovado. |
| Prioridade | Alta |
| Técnica de teste | Transição de estado |
| Pré-condições | Pilha hera-test saudável, Cypress em Electron e conta sintética vazia. |
| Massa de teste | [laudo.pdf](../fixtures/laudo.pdf) |
| Passos | Conferir formulário inválido, selecionar linhas, corrigir 4,20 para 4,23, salvar e reabrir. |
| Resultado esperado | Não gravar antes da confirmação. Manter a leitura original sem depender do texto integral. |
| Resultado obtido | A lista inicial estava vazia. A conta recebeu 4,23 e preservou 4,20 com a unidade original. |
| Status | ✅ Aprovado |
| Evidências | [cypress](../evidencias/ocr/cypress.txt) · [captura](../evidencias/ocr/vision-revisao.png) |
| Referência ao teste automatizado | [cypress/e2e/vision.cy.js L65](../../cypress/e2e/vision.cy.js#L65) |

</details>

<details>
<summary>✅ CT-OCR-011 · Duplicidade e inclusão manual</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Alertar repetições sem eliminar medições distintas. |
| Prioridade | Alta |
| Técnica de teste | Tabela de decisão |
| Pré-condições | Pilha hera-test saudável, Cypress em Electron e conta sintética vazia. |
| Massa de teste | Glicose 4,23 mmol/L em duas datas |
| Passos | Adicionar o valor na mesma data. Alterar a data e o valor. |
| Resultado esperado | Mostrar o aviso somente durante a repetição. |
| Resultado obtido | O aviso apareceu, sumiu após trocar a data e a linha manual permaneceu no histórico. |
| Status | ✅ Aprovado |
| Evidências | [cypress](../evidencias/ocr/cypress.txt) |
| Referência ao teste automatizado | [cypress/e2e/vision.cy.js L65](../../cypress/e2e/vision.cy.js#L65) |

</details>

<details>
<summary>✅ CT-OCR-012 · Transação e isolamento</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Impedir gravação parcial e vínculo entre contas. |
| Prioridade | Alta |
| Técnica de teste | Teste negativo de autorização |
| Pré-condições | Banco hera_test migrado, HERA_TEST=1 e SMTP vazio. |
| Massa de teste | Duas contas sintéticas, um UUID de documento e duas medições |
| Passos | Omitir o aceite, enviar um valor inválido, gravar o lote correto e reutilizar o vínculo na segunda conta. |
| Resultado esperado | Recusar lotes inválidos e proteger o documento da titular. |
| Resultado obtido | Os envios inválidos retornaram 400. A segunda conta permaneceu vazia e a revisão não avançou. |
| Status | ✅ Aprovado |
| Evidências | [integracao](../evidencias/ocr/integracao.txt) |
| Referência ao teste automatizado | [backend/tests/integration.test.ts L311](../../backend/tests/integration.test.ts#L311) |

</details>

<details>
<summary>✅ CT-OCR-013 · Edição, exclusão e novo login</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Conferir alterações persistidas e origem. |
| Prioridade | Alta |
| Técnica de teste | Transição de estado |
| Pré-condições | Pilha hera-test saudável, Cypress em Electron e conta sintética vazia. |
| Massa de teste | Quatro itens confirmados do fluxo de revisão |
| Passos | Sair e entrar. Corrigir o item do PDF para 4,25 e depois excluí-lo. |
| Resultado esperado | Recuperar o histórico, manter origem e excluir só o item escolhido. |
| Resultado obtido | O item editado manteve a origem PDF e a consulta final retornou três itens. |
| Status | ✅ Aprovado |
| Evidências | [cypress](../evidencias/ocr/cypress.txt) |
| Referência ao teste automatizado | [cypress/e2e/vision.cy.js L65](../../cypress/e2e/vision.cy.js#L65) |

</details>

<details>
<summary>✅ CT-OCR-014 · Gráficos e períodos</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Evitar comparar unidades incompatíveis e validar os cinco recortes. |
| Prioridade | Alta |
| Técnica de teste | Análise de limites de calendário |
| Pré-condições | Node 24, dependências instaladas e leitor local. Pilha hera-test saudável, Cypress em Electron e conta sintética vazia. |
| Massa de teste | Glicose em mg/dL e mmol/L, calendário de 31/05/2024 |
| Passos | Selecionar a série em mmol/L, conferir os dois pontos e testar as cinco datas iniciais. |
| Resultado esperado | Excluir a série em mg/dL e respeitar o dia 29 de fevereiro. |
| Resultado obtido | A série exibiu duas medições em mmol/L. Os cinco inícios de período passaram no teste de calendário. |
| Status | ✅ Aprovado |
| Evidências | [local](../evidencias/ocr/local.txt) · [cypress](../evidencias/ocr/cypress.txt) · [captura](../evidencias/ocr/vision-evolucao.png) |
| Referência ao teste automatizado | [backend/tests/unit.test.ts L107](../../backend/tests/unit.test.ts#L107) · [cypress/e2e/vision.cy.js L65](../../cypress/e2e/vision.cy.js#L65) |

</details>

<details>
<summary>✅ CT-OCR-015 · Passaporte seletivo</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Confirmar a seleção individual no arquivo gerado. |
| Prioridade | Alta |
| Técnica de teste | Teste de privacidade |
| Pré-condições | Pilha hera-test saudável, Cypress em Electron e conta sintética vazia. |
| Massa de teste | [laudo.pdf](../fixtures/laudo.pdf) com resultados em duas unidades |
| Passos | Marcar só a glicose corrigida, conferir a prévia e ler o PDF baixado. |
| Resultado esperado | Incluir apenas 4,23 mmol/L entre os itens importados. |
| Resultado obtido | A leitura do PDF encontrou 4,23 mmol/L e não encontrou 123.45 nem o título Painel de teste. |
| Status | ✅ Aprovado |
| Evidências | [cypress](../evidencias/ocr/cypress.txt) |
| Referência ao teste automatizado | [cypress/e2e/vision.cy.js L65](../../cypress/e2e/vision.cy.js#L65) |

</details>

<details>
<summary>✅ CT-OCR-016 · Texto autorizado sem resultados selecionados</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Evitar que a seleção do documento exponha medições desmarcadas. |
| Prioridade | Alta |
| Técnica de teste | Teste negativo de privacidade |
| Pré-condições | Pilha hera-test saudável, Cypress em Electron e conta sintética vazia. |
| Massa de teste | Perfil privado com 83 mg/dL |
| Passos | Guardar só o texto, marcar o documento no passaporte e ler o PDF. |
| Resultado esperado | Incluir o título sem o valor e manter a lista de exames vazia. |
| Resultado obtido | A conta preservou o texto e nenhum resultado. A prévia e o arquivo omitiram 83 mg/dL. |
| Status | ✅ Aprovado |
| Evidências | [cypress](../evidencias/ocr/cypress.txt) |
| Referência ao teste automatizado | [cypress/e2e/vision.cy.js L204](../../cypress/e2e/vision.cy.js#L204) |

</details>

<details>
<summary>✅ CT-OCR-017 · Recriação e persistência</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Recuperar o lote e a sessão após reiniciar serviços. |
| Prioridade | Alta |
| Técnica de teste | Recuperação de estado |
| Pré-condições | Docker com acesso a hera-test e API marcada como teste. |
| Massa de teste | Documento com leitura OCR 81 corrigida para 87 e outro resultado manual |
| Passos | Executar o ensaio, recriar os serviços e reler os dados antes e depois do login. |
| Resultado esperado | Manter exatamente os dados confirmados e a leitura original. |
| Resultado obtido | As duas comparações de exames e documento passaram. O esquema estava atualizado e ambas as bases de teste ficaram sem contas. |
| Status | ✅ Aprovado |
| Evidências | [persistencia](../evidencias/ocr/persistencia.txt) |
| Referência ao teste automatizado | [scripts/persistence.mjs](../../scripts/persistence.mjs) |

</details>

<details>
<summary>✅ CT-OCR-018 · Limites e nova confirmação</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Rejeitar excesso de páginas e bytes e invalidar aceite antigo. |
| Prioridade | Alta |
| Técnica de teste | Valores de fronteira e transição de estado |
| Pré-condições | Pilha hera-test saudável, Cypress em Electron e conta sintética vazia. |
| Massa de teste | PDF de 9 páginas, arquivo de 12.000.001 bytes e laudo curto |
| Passos | Importar as entradas acima dos limites. No laudo curto, confirmar e depois editar o texto. |
| Resultado esperado | Recusar os arquivos excessivos e exigir novo aceite após edição. |
| Resultado obtido | Os dois limites foram informados e a caixa de confirmação voltou a ficar desmarcada. |
| Status | ✅ Aprovado |
| Evidências | [cypress](../evidencias/ocr/cypress.txt) |
| Referência ao teste automatizado | [cypress/e2e/vision.cy.js L177](../../cypress/e2e/vision.cy.js#L177) |

</details>

<details>
<summary>✅ CT-OCR-019 · Responsividade e paletas</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Detectar rolagem horizontal indevida. |
| Prioridade | Média |
| Técnica de teste | Matriz de viewport |
| Pré-condições | Pilha hera-test saudável, Cypress em Electron e conta sintética vazia. |
| Massa de teste | Revisão com nove linhas e série com dois pontos |
| Passos | Percorrer 360, 390, 430, 768 e 1280 px. Alternar as quatro paletas na revisão a 360 px. |
| Resultado esperado | Não ultrapassar a largura de tela nem a do diálogo. |
| Resultado obtido | As verificações de largura passaram no Electron para o diálogo e a página. |
| Status | ✅ Aprovado |
| Evidências | [cypress](../evidencias/ocr/cypress.txt) · [captura](../evidencias/ocr/vision-revisao.png) |
| Referência ao teste automatizado | [cypress/e2e/vision.cy.js L65](../../cypress/e2e/vision.cy.js#L65) |

</details>

<a id="ct-ocr-020"></a>
<details>
<summary>📱 CT-OCR-020 · Captura em celular físico após a hospedagem</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Conferir permissões e orientação de câmera traseira. |
| Prioridade | Alta |
| Técnica de teste | Exploração em dispositivo |
| Pré-condições | Após hospedagem na VPS, ambiente de homologação isolado com HTTPS válido, conta sintética e aparelhos físicos Android e iPhone. |
| Massa de teste | Primeira página impressa do [laudo sintético](../fixtures/laudo.pdf). |
| Passos | Em cada aparelho, abrir Exames → Escanear documento → Usar câmera. Fotografar em retrato e paisagem. Repetir com sombra e leve inclinação. Cancelar uma captura e repetir com permissão negada quando disponível. |
| Resultado esperado | Prévia legível ou indicação de incerteza, com opção de girar e corrigir. Após recusa ou cancelamento, o seletor de arquivos e o cadastro manual continuam acessíveis. Nenhuma gravação antes da revisão. |
| Resultado obtido | Não executado. Aguardando homologação na VPS e aparelhos físicos. |
| Status | ⏳ Pendente |
| Evidências | Nenhuma captura física disponível. |
| Referência ao teste automatizado | Sem automação do sensor. O [cenário de imagem](../../cypress/e2e/vision.cy.js#L150) cobre apenas o arquivo. |

</details>

<details>
<summary>✅ CT-OCR-021 · Seções que continuam na página seguinte</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Evitar que uma quebra de página transforme um histórico ou referência em leitura atual. |
| Prioridade | Alta |
| Técnica de teste | Transição de estado entre páginas |
| Pré-condições | Node 24 e parser local. |
| Massa de teste | Sequência sintética de quatro páginas com hemograma, histórico, resultados atuais e referências. |
| Passos | Interpretar as páginas na ordem, mantendo a seção. Conferir a retomada após o título de resultados atuais. |
| Resultado esperado | Ignorar o histórico e as referências até uma nova seção de resultados. |
| Resultado obtido | As páginas de continuação não geraram medições. A seção atual gerou uma. |
| Status | ✅ Aprovado |
| Evidências | [Vitest](../evidencias/ocr/local.txt) |
| Referência ao teste automatizado | [unit.test.ts L143](../../backend/tests/unit.test.ts#L143) |

</details>

<details>
<summary>✅ CT-OCR-022 · PDF misto e correção da leitura OCR</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Confirmar que o leitor escolhe o método por página e preserva a origem após salvar. |
| Prioridade | Alta |
| Técnica de teste | Teste de ponta a ponta com entrada heterogênea |
| Pré-condições | Pilha hera-test ativa, Cypress e conta sintética vazia. |
| Massa de teste | PDF gerado em memória com LDL em texto na primeira página e JPEG de glicose e ferritina na segunda. |
| Passos | Importar o PDF, verificar as origens, selecionar só glicose, alterar 85 para 86, confirmar, recarregar e consultar o estado. |
| Resultado esperado | Uma medição com origem OCR, leitura inicial e vínculo ao documento. |
| Resultado obtido | As páginas indicaram PDF e OCR. O histórico e a API devolveram 86, com leitura inicial 85 e o UUID do laudo. |
| Status | ✅ Aprovado |
| Evidências | [Cypress](../evidencias/ocr/cypress.txt) |
| Referência ao teste automatizado | [vision.cy.js L223](../../cypress/e2e/vision.cy.js#L223) |

</details>

## Homologação manual após a hospedagem na VPS

Estes casos e o [CT-OCR-020](#ct-ocr-020) dependem de um ambiente isolado com HTTPS válido e contas de teste vazias. Usar somente material sintético. Registrar por execução a data, o modelo do aparelho, a versão do sistema, o navegador, o formato recebido e as evidências sem dados pessoais ou credenciais.

<a id="ct-ocr-023"></a>
<details>
<summary>📱 CT-OCR-023 · Upload pelo iPhone a partir de Fotos e Arquivos</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar a importação pelos seletores nativos e a escolha de guardar a cópia da imagem. |
| Prioridade | Alta |
| Técnica de teste | Compatibilidade em dispositivo e particionamento por formato |
| Pré-condições | iPhone físico, Safari e homologação da VPS acessível por HTTPS. |
| Massa de teste | Imagens JPEG e PNG do [laudo sintético](../fixtures/laudo.pdf) e uma foto HEIC da folha impressa. |
| Passos | Abrir Exames → Escanear documento → Galeria ou arquivos. Selecionar a imagem em Fotos e repetir em Arquivos. Cancelar uma seleção. Conferir orientação, texto e unidade. Salvar uma vez sem cópia visual e outra com a opção marcada. Reabrir os documentos. |
| Resultado esperado | JPEG e PNG abrem para revisão. Se o seletor entregar HEIC sem conversão, o formato é recusado sem gravação. Se entregar JPEG, a imagem segue para revisão. A cópia visual só aparece quando autorizada. |
| Resultado obtido | Não executado após a hospedagem. |
| Status | ⏳ Pendente |
| Evidências | Nenhuma. Registrar separadamente a origem e o formato efetivamente recebido. |
| Referência ao teste automatizado | [Vision com imagens](../../cypress/e2e/vision.cy.js#L150) cobre a leitura em Electron. O seletor nativo exige teste manual. |

</details>

<a id="ct-ocr-024"></a>
<details>
<summary>🧭 CT-OCR-024 · PDF e OCR no Safari do iPhone e do Mac</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Verificar o carregamento local dos módulos, do WebAssembly e dos modelos no Safari pelo domínio hospedado. |
| Prioridade | Alta |
| Técnica de teste | Compatibilidade entre navegadores e inspeção de rede |
| Pré-condições | Safari em iPhone e macOS, HTTPS válido na homologação da VPS e cache limpo na primeira execução. |
| Massa de teste | [Laudo de duas páginas](../fixtures/laudo.pdf) e uma cópia digitalizada sem camada textual. |
| Passos | Em cada aparelho, selecionar os dois PDFs separadamente. Conferir páginas, progresso, origens e unidades. Inspecionar a rede com as ferramentas do Safari. Fechar antes da confirmação, reabrir e repetir após recarregar. |
| Resultado esperado | O PDF textual oferece nove candidatos. O digitalizado usa OCR com revisão. Os recursos do leitor vêm da própria origem, sem envio do laudo a terceiros ou gravação antes do aceite. O cancelamento mantém a conta vazia. |
| Resultado obtido | Não executado no Safari. |
| Status | ⏳ Pendente |
| Evidências | Nenhuma. Registrar versões e capturas sem cookies ou conteúdo das requisições privadas. |
| Referência ao teste automatizado | [PDF textual](../../cypress/e2e/vision.cy.js#L65) e [PDF misto](../../cypress/e2e/vision.cy.js#L223) foram exercitados em Electron. |

</details>

<a id="ct-ocr-025"></a>
<details>
<summary>🔒 CT-OCR-025 · Revisão, novo login e passaporte seletivo no Safari</summary>

| Campo | Descrição |
| --- | --- |
| Objetivo | Conferir sessão HTTPS, edição por toque e privacidade do PDF aberto no visualizador do iPhone. |
| Prioridade | Alta |
| Técnica de teste | Fluxo completo em aparelho físico |
| Pré-condições | Safari no iPhone, conta sintética e homologação isolada na VPS. |
| Massa de teste | [Laudo sintético](../fixtures/laudo.pdf) com resultados em mmol/L e mg/dL. |
| Passos | Corrigir 4,20 para 4,23, selecionar também o colesterol de 123.45 e confirmar. Sair e entrar. Conferir as séries por unidade. No passaporte selecionar apenas a glicose corrigida, baixar o PDF e abri-lo em Arquivos. Comparar com a prévia. |
| Resultado esperado | A conta preserva a leitura original e a correção. O PDF mostra 4,23 mmol/L sem o valor anterior, o colesterol, a imagem ou o texto integral não selecionados. |
| Resultado obtido | Não executado no Safari. |
| Status | ⏳ Pendente |
| Evidências | Nenhuma. Guardar somente evidências sintéticas após a execução. |
| Referência ao teste automatizado | [Passaporte em Electron](../../cypress/e2e/vision.cy.js#L65). A abertura no visualizador nativo continua manual. |

</details>
