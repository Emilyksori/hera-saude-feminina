# Ocorrências da HERA

Registro histórico de problemas investigados durante o desenvolvimento e seus testes de regressão.

## HERA Vision

<details open>
<summary>🛠️ Correções verificadas em 18/12/2026</summary>

| ID | Como conferir | Impacto e correção | Teste de regressão |
| --- | --- | --- | --- |
| BUG-OCR-001 | Ler uma linha sintética com valor negativo precedido de dois-pontos. | O parser inicial tratava o sinal como separador. Removida a regra que poderia apresentar um valor positivo. A linha continua no texto para revisão. | CT-OCR-004 · [Vitest](../../backend/tests/unit.test.ts) |
| BUG-OCR-002 | Guardar o texto de um laudo sem selecionar nenhuma medição. Marcar só o documento no passaporte. | A identificação do laudo estruturado dependia de haver resultados salvos. A classificação agora protege o texto integral também com seleção vazia. | CT-OCR-016 · [Cypress](../../cypress/e2e/vision.cy.js) |
| BUG-OCR-003 | Corrigir a leitura antes de gravar sem guardar o texto integral. | A primeira implementação perdia o valor lido. As colunas opcionais preservam a leitura dos itens selecionados. | CT-OCR-010 e CT-OCR-017 · [Cypress](../../cypress/e2e/vision.cy.js) · [Persistência](../../scripts/persistence.mjs) |
| BUG-OCR-004 | Continuar uma seção de resultados anteriores na página seguinte. | A análise isolada de cada página perdia o cabeçalho anterior. O parser agora carrega o estado até a próxima seção atual. | CT-OCR-021 · [Vitest](../../backend/tests/unit.test.ts) |

As ocorrências foram identificadas durante a implementação e a revisão do código. Os links apontam para os testes que cobrem as correções.

</details>

<details>
<summary>⚠️ Observações de ambiente e limitações</summary>

| Item | Situação | Acompanhamento |
| --- | --- | --- |
| Portas locais | A primeira subida de teste encontrou 4000 ocupada pela pilha normal. | Isolamento aplicado em 3300. [Roteiro](../../docs/TESTES.md#quando-as-portas-de-desenvolvimento-já-estiverem-ocupadas). |
| Driver pg | Aviso preexistente de consultas simultâneas no mesmo cliente, sem falha nos testes. | Rever o adaptador antes da atualização para pg 9. [Log](../../backend/tests/integration.test.ts). |
| Leitura parcial | OCR e tabelas com várias colunas podem exigir conferência. O resultado da leitura depende da qualidade da foto e da camada de texto do PDF. | Preservar revisão obrigatória e ampliar as massas sintéticas conforme novos formatos apareçam. |

</details>

## HERA Care

<details open>
<summary>🛠️ Ocorrências corrigidas em 18/12/2026</summary>

| ID | Como reproduzir | Correção | Verificação |
| --- | --- | --- | --- |
| BUG-CARE-001 | Salvar dois episódios na mesma data. A primeira interface mostrava “1 dias”. | Ajustada a concordância de dias, episódios e contadores. | Captura em 390 px e [Cypress](../../cypress/e2e/care.cy.js) |
| BUG-CARE-002 | Agrupar “Sem dor”, “Menstruação” e “Relato livre” com uma queixa nomeada. A primeira versão também os classificava como sintomas nos pares. | Preservados os registros no diário e separadas as frequências de sintomas nomeados. | [Vitest · separa registros sem sintoma nomeado](../../backend/tests/care.test.ts) |

A primeira ocorrência foi observada na revisão visual e a segunda na revisão do motor.

</details>

## HERA AI

| ID | Reprodução ou observação | Tratamento | Verificação |
| --- | --- | --- | --- |
| BUG-AI-001 | O adaptador classificava JSON quebrado, ferramenta e resposta truncada como serviço fora do ar. | Corrigido. O transporte distingue resposta inválida de socket indisponível. Ambos preservam o texto por regras. | [CT-AI-020](../../backend/tests/ai.test.ts) |
| BUG-AI-002 | O filtro de caracteres do PDF convertia o travessão antes da quantidade de dias em interrogação. | Corrigido. O PDF usa hífen para esse caractere. O teste real lê o texto exportado e verifica o separador. | [CT-AI-018](../../cypress/real/ollama.cy.js) e [asserção](../../cypress/real/ollama.cy.js) |
| QA-AI-001 | A primeira execução do Cypress excedeu 30 s em duas capturas, nos cenários de paletas de AI e Care. | Intermitência de ambiente em investigação. A repetição da suíte completa em cópia temporária passou sem aumentar o limite ou desativar as capturas. | Primeira tentativa e [nova execução](../../cypress/e2e/ai.cy.js) |

## HERA SUS

Rodada de 19/12/2026. A revisão visual complementou os testes de largura.

| ID | Como conferir | Impacto e correção | Verificação |
| --- | --- | --- | --- |
| BUG-SUS-01 | Abrir uma jornada na paleta vinho em 360 px | O título da linha do tempo herdava texto escuro sobre fundo escuro. Ajustamos no SUS a cor de títulos e controles fora dos cartões. O SUS 18 confere as cores do título, da lista e do retorno nessa paleta. | Antes, depois e [CT-SUS-038](casos_de_teste_hera_sus.md#ct-sus-038) |
| REV-SUS-02 | Inspecionar o menu de ferramentas abaixo da navegação principal | O uso de um segundo elemento nav herdava as regras de posicionamento do menu móvel. A barra SUS usa navegação identificada por role e nome acessível, com estilo próprio. Achado na revisão do código. | Painel |
| REV-SUS-03 | Seguir a entrada da jornada no Care | O carregamento padrão podia competir com a seleção de registros. A renderização chama apenas o carregamento pertinente e verifica a presença do painel depois da resposta. Achado na revisão do código. | [CT-SUS-037](casos_de_teste_hera_sus.md#ct-sus-037) |

### Ocorrências da automação

As duas primeiras execuções do SUS 14 falharam por expectativas incorretas no teste. A primeira usava um índice fixo para encontrar a unidade sem endereço na lista ordenada. A segunda esperava 11,1 km para 0,1° de longitude a 22° de latitude sul. O teste passou a localizar o cartão pelo nome e a conferir 10,3 km. A rotina de distância também foi verificada no equador em SUS 08.

Após o ajuste de contraste, uma execução do SUS 18 excedeu 30 segundos em `cy.screenshot()` no Electron. A causa do timeout de captura permanece indeterminada.

## Etapa 07 · HERA Insights e Barreiras

| Ocorrência | Correção ou tratamento | Conferência |
| --- | --- | --- |
| O rascunho confundia a recorrência de uma categoria com qualquer registro em dois dias | Separar dias por categoria e ignorar Sem dor e Menstruação no cálculo de recorrência | CT-INS-017 e 018 |
| A supressão de um estado podia deixar seus municípios e estatísticas dependentes disponíveis | Recalcular cada nível antes de publicar o seguinte. Bloquear concentração excessiva de registros | CT-INS-015, 021, 027 e 028 |
| O rascunho interrompia as esperas no fim da competência e não capturava desfechos posteriores | Usar hoje como referência da coorte do pedido | CT-INS-025 e 026 |
| O nome da função de consentimentos colidia com a contribuição do Bloom | Separar os nomes no cliente clássico | CT-BAR-001 a 004 e regressão |
| Minha espera repetia o botão de barreiras | Remover a segunda chamada e preservar o acesso pela jornada | CT-BAR-008 e 011 |
| O carregamento da página no SUS 16 não exibiu a navegação em uma rodada | Causa não confirmada. O mesmo teste passou na repetição e na regressão completa, sem flexibilizar a asserção | [Regressão](../../cypress/e2e/insights.cy.js) |
| Dois testes procuravam os arquivos sem o sufixo territorial _BR | Corrigir somente os caminhos esperados no Cypress | CT-INS-036 e 037 |
| Captura longa repetia o cabeçalho fixo do Electron | Registrar apenas a área visível e posicionar o mapa antes da captura | Painel |

Um build Docker encontrou ETXTBSY na instalação de esbuild e passou ao repetir. A execução de integração registrou um aviso de depreciação de consultas concorrentes do driver pg. Rever antes de atualizar para pg 9. A aprovação local não substitui a revisão de divulgação estatística nem testes em aparelhos físicos.

## Etapa 10 · 20/12/2026

| Registro | Observação | Tratamento e verificação |
| --- | --- | --- |
| SUP-01 | O fluxo pontual consultava todas as relações enquanto se acompanhava uma titular | Separação do fluxo antigo e descarte da projeção na troca. Exercitado em três contextos |
| SUP-02 | No bordô, texto de alerta e botões do menu inferior tinham contraste insuficiente nas primeiras capturas | Ajustados fundo, texto, ícones e classes das ações. Inspeção visual das novas capturas. Validação de acessibilidade em aparelho ainda pendente |
| SUP-03 | Reserva poderia aparecer na prévia ou seguir bloqueando o presente após revogação | Mascarados estado e versão. Verificada nova reserva por outro vínculo em PostgreSQL |
| SUP-04 | Aceite da presença antiga podia permanecer após mudança de data na Jornada | Sincronização transacional, novos recibos e bloqueio de resposta cancelada. Regressão de integração aprovada |
| SUP-05 | Edição poderia alterar o prazo. Na correção, lint detectou retorno antecipado que ocultava o seletor | Opção de manter o vencimento, correção do retorno e novas verificações de formulário e de timestamp no banco |
| SUP-06 | Cápsula de autoria do acompanhante podia ficar sem comando de exclusão após favoritamento | Usada a versão do item para autoria e da entrega para favorito. Fluxo inverso testado |
| SUP-07 | O driver pg emite aviso de depreciação de consultas sobrepostas durante a integração | Sem falha na versão atual. Rastrear a origem antes de atualizar para pg 9 |
## Etapa 11 · Bloom

| Situação observada | Intervenção e verificação |
|---|---|
| Primeira execução interrompida em Vision por ECONNREFUSED | Servidor efêmero substituído por Compose 3400 com volume próprio. Os cinco cenários Vision passaram na repetição. |
| Cypress e Playwright simultâneos atingiram HTTP 429 no registro de Support | Repetir separadamente. Mantido o limite de 15 por minuto. |
| Dia e noite alternados reconstruíam o terreno, cerca de 4 quadros/s | Cache dos dois últimos terrenos, filtro de itens fora do laço e limite de copas no arranjo automático. Ver benchmark. |
| Cabeçalho alto no celular e aviso cobrindo parte do jardim em captura | Compactação e espera pelo encerramento do aviso nos testes. A peça continua acessível por lista. |
| Densidade elevada cobria o lago e a capivara | Reservada clareira na distribuição e mantido o excedente no inventário. |
| Campos da embalagem podiam ser perdidos ao mudar entre planejada e declarada | Preservar os campos ao alternar essas situações e limpar no cancelamento. A validação da data continua obrigatória no servidor. |

Permanece aviso de depreciação do pg durante as integrações. Conferir em atualização planejada.

## Etapa 12 · 20/12/2026

- DEV-01. A troca do painel inicial removeu o acesso recolhível aos exames. Restaurado em app.js. O caso original de conta, PDF e retorno após login voltou a passar.
- DEV-02. Um estilo global de SVG limitava os gráficos a 21 px de altura. Altura proporcional no CSS da central, teste de dimensão e abertura de ponto.
- DEV-03. Correção sem ID externo podia permitir reimportar a versão antiga. A transação compara impressões anteriores preservadas na trilha. Novo teste PostgreSQL passou.
- DEV-04. A primeira implementação do extrator dependia da interface global ao importar em Node. O parser agora é independente e tem testes de texto isolados.
- QA-12. HTTP 429 em execuções Cypress consecutivas na mesma origem, inclusive em Support e SUS. Repetir por lotes espaçados e conferir os relatórios. Nenhum aumento nos limites da aplicação.
- Limitação conhecida. Reflexo forte deixou três valores sem sugestão. A tela requer revisão e permite nova fotografia. Validação em equipamentos reais permanece pendente.

## HERA Experience

| Antes | Depois | Motivo |
| --- | --- | --- |
| Barra de acompanhante com controles dispersos e navegação inferior no desktop | Estrutura compartilhada com destinos no centro e utilidades agrupadas | Facilita localizar ações e mantém o perfil ativo visível. |
| Cartão claro e links claros no tema Cereja | Fundo semântico e acento com contraste | Mantém a informação legível nas diferentes aparências. |
| Personagens pequenos e escuros, e botão ligado ao primeiro sentimento | SVG com dimensões e cores resolvidas, carrossel com seleção atual | Restaura a leitura da interface e evita registrar a opção errada. |
| Foto do login dentro de um pequeno cartão | Painel ilustrado até a borda e formulário à direita | Abre espaço para a imagem e mantém a entrada claramente separada. |
| Pontos sobrepostos no mapa corporal a certas larguras | Dimensões proporcionais, pontos menores e lista textual sincronizada | Facilita seleção por clique, toque ou teclado. |
| Títulos escuros em cartões do acompanhante no tema Cereja | Os títulos herdam a cor semântica da superfície | O axe havia sinalizado contraste abaixo do esperado. |

A cobertura funcional está nos [casos de Experience](casos_de_teste_hera_experience_revisao.md) e no [teste Playwright](../../scripts/experience-e2e.mjs).

### Regressão de importação de imagens

Em 21/12/2026, Devices recusava JPEG sem MIME e Vision recusava JPEG sem extensão. A importação passou a reconhecer o formato pelo conteúdo e a usar o decodificador do navegador quando `createImageBitmap` estiver indisponível. [Regressão de OCR](../../scripts/ocr-images-e2e.mjs)
