# 🐞 Ocorrências da HERA

## HERA Vision

<details open>
<summary>🛠️ Correções verificadas em 18/12/2026</summary>

| ID | Como conferir | Impacto e correção | Evidência de regressão |
| --- | --- | --- | --- |
| BUG-OCR-001 | Ler uma linha sintética com valor negativo precedido de dois-pontos. | O parser inicial tratava o sinal como separador. Removida a regra que poderia apresentar um valor positivo. A linha continua no texto para revisão. | CT-OCR-004 · [Vitest](../evidencias/ocr/local.txt) |
| BUG-OCR-002 | Guardar o texto de um laudo sem selecionar nenhuma medição. Marcar só o documento no passaporte. | A identificação do laudo estruturado dependia de haver resultados salvos. A classificação agora protege o texto integral também com seleção vazia. | CT-OCR-016 · [Cypress](../evidencias/ocr/cypress.txt) |
| BUG-OCR-003 | Corrigir a leitura antes de gravar sem guardar o texto integral. | A primeira implementação perdia o valor lido. As colunas opcionais preservam a leitura dos itens selecionados. | CT-OCR-010 e CT-OCR-017 · [Cypress](../evidencias/ocr/cypress.txt) · [Persistência](../evidencias/ocr/persistencia.txt) |
| BUG-OCR-004 | Continuar uma seção de resultados anteriores na página seguinte. | A análise isolada de cada página perdia o cabeçalho anterior. O parser agora carrega o estado até a próxima seção atual. | CT-OCR-021 · [Vitest](../evidencias/ocr/local.txt) |

As ocorrências foram identificadas durante a implementação e a revisão do código. Os links registram a verificação após a correção. Não há capturas das versões intermediárias.

</details>

<details>
<summary>⚠️ Observações de ambiente e limitações</summary>

| Item | Situação | Acompanhamento |
| --- | --- | --- |
| Portas locais | A primeira subida de teste encontrou 4000 ocupada pela pilha normal. | Isolamento aplicado em 3300. [Roteiro](../../docs/TESTES.md#quando-as-portas-de-desenvolvimento-já-estiverem-ocupadas). |
| Driver pg | Aviso preexistente de consultas simultâneas no mesmo cliente, sem falha nos testes. | Rever o adaptador antes da atualização para pg 9. [Log](../evidencias/ocr/integracao.txt). |
| Leitura parcial | OCR e tabelas com várias colunas podem exigir conferência. O resultado da leitura depende da qualidade da foto e da camada de texto do PDF. | Preservar revisão obrigatória e ampliar as massas sintéticas conforme novos formatos apareçam. |

</details>

## HERA Care

<details open>
<summary>🛠️ Ocorrências corrigidas em 18/12/2026</summary>

| ID | Como reproduzir | Correção | Evidência após correção |
| --- | --- | --- | --- |
| BUG-CARE-001 | Salvar dois episódios na mesma data. A primeira interface mostrava “1 dias”. | Ajustada a concordância de dias, episódios e contadores. | [Captura em 390 px](../evidencias/hera-care/care-390-tema-1.png) e [Cypress](../evidencias/hera-care/cypress.txt) |
| BUG-CARE-002 | Agrupar “Sem dor”, “Menstruação” e “Relato livre” com uma queixa nomeada. A primeira versão também os classificava como sintomas nos pares. | Preservados os registros no diário e separadas as frequências de sintomas nomeados. | [Vitest · separa registros sem sintoma nomeado](../evidencias/hera-care/local.txt) |

A primeira ocorrência foi observada na revisão visual e a segunda na revisão do motor. As evidências arquivadas mostram a versão corrigida.

</details>
