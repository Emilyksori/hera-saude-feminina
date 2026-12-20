# Casos da Etapa 13 revisada

Pré-condições comuns. Use o preview sintético com `test: true`, uma conta temporária vazia e navegador com idioma pt-BR e timezone America/Sao_Paulo. A automação registra eventos e mede o histórico nessa conta. A demonstração do Insights usa dados agregados sintéticos.

| Caso | Passos | Resultado esperado | Evidência |
| --- | --- | --- | --- |
| CT-EXP-001 | Abrir boas-vindas, login e cadastro. Exibir senha, ocultar, abrir recuperação e voltar. Continuar cadastro. | A imagem mantém o painel desktop. A troca preserva e-mail, esconde a senha ao voltar e leva foco ao título. | Playwright Experience e capturas públicas |
| CT-UI-001 | Abrir Personalizar meu início. Subir Meus registros. Desligar sentimentos e indicadores, salvar e recarregar. Restaurar padrão. | A ordem e os controles persistem na conta e retornam ao padrão após confirmação. | Playwright Experience e captura de organização |
| CT-UI-002 | Alternar oito larguras, trocar de fase, abrir Registrar e escolher Medição. | Abas preservadas, aplicativo sem rolagem lateral, formulário real de medição visível. | Playwright Experience e galeria |
| CT-A11Y-001 | Inspecionar regras axe A e AA, 24 variantes de temas, Essencial com fonte extra grande a 320 px e teclado no carrossel. | Rótulos e seleção disponíveis, painel alcançável, contraste auditado. | Playwright Experience e relatório |
| CT-PWA-001 | Obter manifesto, conferir standalone e inspecionar Cache Storage em conta sintética. | Manifesto servido com MIME correto e sem cache privado criado. | Playwright Experience e roteiro do iPhone |
| CT-FEEL-001 | Passar pelos dez personagens, testar gesto horizontal e seta. Selecionar dois sentimentos e um texto. Recarregar e abrir Histórico emocional. | Cada personagem reage. O histórico privado mantém as três escolhas. | Playwright, quadros dos personagens e vídeo da titular |
| CT-FEEL-002 | Marcar Abdômen, trocar para Costas e marcar Costas. Escolher frequência e fluxo. Salvar. | Contador, lista e figura em sincronia, frequência e regiões persistidas. | Playwright e captura do mapa |
| CT-MOTION-001 | Alternar rapidamente quatro telas, voltar e avançar. Aguardar dados SUS com resposta controlada. | Somente a rota atual permanece visível. O progresso acompanha a resposta real sem bloquear a navegação. | Playwright Experience |
| CT-MOTION-002 | Abrir e fechar Registrar e testar modo Essencial e Reduzir Movimento. | Foco volta ao acionador e o comportamento se mantém com o efeito desativado. | Playwright, gravação e quadros da entrada |
| CT-EXP-002 | Gravar mapa, sentimentos, configurações e atalhos em banco de teste. Após reinício, repetir na mesma sessão e depois de novo login. | Estado persistido sem usar armazenamento do navegador. | `npm run test:persistence -- --local` |

Consulte [resultados e retestes](../../docs/PROGRESSO_ETAPA_13_REVISAO.md) e [galeria real](../evidencias/hera-experience-revisao/index.html).

| Caso adicional | Passos e resultado esperado |
| --- | --- |
| CT-EXP-003 | Abrir Ajuda nesta tela em Devices, seguir o tutorial de pressão, avançar, voltar e sair. O foco acompanha a instrução e retorna ao acionador ao fechar. A revisão do diário permanece igual. |
| CT-UI-003 | Abrir Medição, trocar Sono por Energia e digitar 70. A bateria mostra 70% e o campo de valor continua sendo a origem do dado. Cancelar sem gravar. |
| CT-UI-004 | Abrir Doar no Bloom e trocar a categoria para Medicamentos. O pictograma muda e a revisão de validade continua obrigatória no fluxo existente. |
| CT-MOTION-003 | Abrir a seção Acessibilidade pelo ponteiro. A seção expandida executa a transição local e fecha imediatamente pelo controle nativo. |
