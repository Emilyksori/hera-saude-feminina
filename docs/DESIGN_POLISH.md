# Acabamento da HERA

O refinamento parte da versão premium na branch `redesign/hera-premium`. As capturas iniciais usam a árvore de trabalho que já continha o redesign. A implementação atua na interface e nos roteiros de QA, com o backend da branch, as 12 migrations existentes e PostgreSQL 17 isolado para validação.

## Auditoria e correções

| Área | Evidência inicial e causa | Correção |
| --- | --- | --- |
| Insights | O seletor de mês e o território eram brancos mesmo em Eclipse, Amora e Aurora. As regras com `#insBody` sobrepunham o fundo semântico do formulário. A seta do `select` também desaparecia depois da substituição do fundo legado. | Campos nativos, seletor complementar, menus, séries, indicadores e tooltips usam superfícies e texto da paleta. As bordas dos controles usam um token de contraste próprio. O `color-scheme` segue a paleta, com ícones nativos e foco de teclado visível. |
| Gestão | A seleção de mês ocupava duas linhas por causa da posição do calendário complementar. Os filtros deslocavam indicadores e gráficos para baixo. O mapa e a evolução empilhavam pela largura da janela, mesmo quando havia espaço para os dois. | A barra agrupa o período e os filtros territoriais. A evolução e o mapa compartilham o espaço quando a área útil comporta os dois, com mais largura para a série. A visão geral mantém os dez indicadores. As seções temáticas mantêm os recortes e séries contextualizadas, o mapa territorial mantém sua tabela e Relatórios mantém as exportações. |
| Perfil e configurações | A foto encolhia com nomes extensos, e o grupo de fases esticava cada rótulo de forma diferente ao quebrar linha. A barra do modal cobria opções durante a rolagem. Em 320 px, o título e os controles do cabeçalho podiam forçar a largura. | A foto mantém proporção quadrada. As ações de experiência se rearranjam pelo espaço do cartão. As fases usam botões de tamanho intrínseco. Os controles de salvar seguem o fluxo do modal, depois das opções. O título e o cabeçalho conseguem encolher na largura disponível. |
| Notebook e desktop | Início, cabeçalho e telas internas usavam limites diferentes. A home esticava o destaque do SUS junto a um cartão de ciclo, mesmo em uma conta sem registros. | O conteúdo principal e o cabeçalho compartilham margens. No desktop, a Jornada SUS divide a linha com o registro emocional em proporções diferentes. O conteúdo clínico entra em um resumo separado, sem altura fixa. |
| Tipografia | Nomes longos, células e cartões estreitos competiam com ícones e valores. A pressão tinha pontos de quebra entre sistólica e diastólica. | Manrope, Sora e Cormorant Garamond mantêm seus papéis. Número, unidade e códigos de data têm agrupamento próprio. Dispositivos e Insights usam números tabulares, com quebra de emergência disponível para valores extensos. |

Impeccable orientou a revisão de composição, reflow, contraste, medidas tipográficas e simplificação. Emil Design Engineering orientou a revisão de foco e interação. Abrir e fechar por teclado é imediato, a troca de período conserva a tela enquanto a consulta está em andamento e devolve o foco ao controle de origem, e o movimento já definido para navegação, modais, Feelings e Bloom continua subordinado à preferência da usuária e ao sistema.

## Inventário e destino dos recursos do Início

| Antes | Depois |
| --- | --- |
| Saudação e data | Saudação, data, Avisos e acesso rápido à ajuda. Pedidos ativos e indisponibilidade da rede recebem prioridade quando existem. |
| Jornada SUS, cartão adicional do Passaporte e atalhos para os mesmos destinos | Jornada SUS em destaque com a próxima ação registrada, quando disponível. **Preparar consulta** abre o Passaporte pela Jornada. A busca de unidades, Minha espera e os lembretes continuam em **SUS**. |
| Atalhos para Aparelhos, Exames, Diário e Bloom, atalhos preferidos e bloco Mais recursos | Ações rápidas com os atalhos personalizados que acrescentam um acesso na home. Exames e Bloom ficam no dock. Dispositivos, Diário e HERA Care mantêm acesso no Início. As preferências de exibição e ordenação continuam na conta. |
| Registro emocional privado e check-in de apoio no mesmo fluxo | **Como você está hoje?** abre o registro privado. O check-in compartilhado fica em **Apoio**. |
| Ciclo ou fase, indicadores, gráfico e histórico misto | **Minha saúde** mostra até três resumos com registros. O ciclo ou fase ocupa uma vaga quando aplicável. A ordem dos demais indicadores vem da personalização. Histórico, gráficos e painel completo ficam em **Dispositivos**. |
| Últimos registros, análises, gráficos de exames e cartão de apoio | **Diário** para registros, **HERA Care** para análise e resumo mensal, **Exames** para evolução e documentos, **Apoio** para a rede. |

## Arquivos deste refinamento

- `public/premium.css`, `public/experience.css`, `public/insights.css` e `public/devices.css` definem as correções de cor, layout, foco e tipografia.
- `public/app.js`, `public/community.js`, `public/devices.js`, `public/experience.js`, `public/gestao.js`, `public/jornada.js`, `public/network.js` e `public/sus.js` atualizam a apresentação, os atalhos e os estados.
- `scripts/design-polish-e2e.mjs`, `scripts/devices-e2e.mjs`, `scripts/experience-e2e.mjs`, `scripts/final-experience-e2e.mjs`, `cypress/e2e/core.cy.js` e `cypress/support/care.js` conferem os fluxos e acompanham os acessos reorganizados.

## Comparativos

| Tela | Antes | Depois |
| --- | --- | --- |
| Início em 1366 × 768 | [Captura](../qa/evidencias/design-polish/antes/inicio-1366.png) | [Captura](../qa/evidencias/design-polish/depois/inicio-1366.png) |
| Início em 1920 × 1080 | [Captura](../qa/evidencias/design-polish/antes/inicio-1920.png) | [Captura](../qa/evidencias/design-polish/depois/inicio-1920.png) |
| Início em 390 px | [Captura](../qa/evidencias/design-polish/antes/inicio-390.png) | [Captura](../qa/evidencias/design-polish/depois/inicio-390.png) |
| Perfil em 1366 × 768 | [Captura](../qa/evidencias/design-polish/antes/perfil-1366.png) | [Captura](../qa/evidencias/design-polish/depois/perfil-1366.png) |
| Perfil em 360 px | [Captura](../qa/evidencias/design-polish/antes/perfil-360.png) | [Captura](../qa/evidencias/design-polish/depois/perfil-360.png) |
| Período no Insights em Eclipse | [Captura](../qa/evidencias/design-polish/antes/periodo-eclipse.png) | [Captura](../qa/evidencias/design-polish/depois/periodo-eclipse.png) |
| Insights em 390 px | [Captura](../qa/evidencias/design-polish/antes/insights-390.png) | [Captura](../qa/evidencias/design-polish/depois/insights-390.png) |

## Reprodução do QA

Use Node 24 e o [roteiro com PostgreSQL isolado](TESTES.md#integração-e-navegador-com-postgresql-local). Habilite `HERA_DEMO=1` apenas na instância de teste. A matriz confirma o marcador de teste antes de criar a conta e a exclui ao final. `HERA_AXE_PATH` pode apontar para uma cópia local de `axe.min.js`.

```sh
HERA_TEST=1 HERA_QA_ORIGIN=http://127.0.0.1:3566 \
  node scripts/design-polish-e2e.mjs
```

## Resultados

- Node 24.19.0 com `npm ci`, `npm run setup`, build, lint, typecheck, verificação dos arquivos servidos e `git diff --check` concluídos.
- `npm test` passou em 124 testes. As quatro suítes de integração passaram em 101 testes no PostgreSQL 17 isolado.
- Os sete arquivos do Cypress cobriram 28 testes. Duas verificações do SUS receberam HTTP 429 durante a execução simultânea de suítes. Os seis testes do SUS passaram na repetição em uma instância isolada, com o limitador ativo.
- O Playwright conferiu Premium, Experience, a experiência com contas de apresentação, a persistência privada de pré-natal e medicamentos e a rede de apoio com treinamento de alertas. A gestão autenticada foi aberta com uma conta sintética e conferida no estado com supressão, com Relatórios e seus controles de exportação disponíveis.
- A matriz de acabamento cobriu 320, 360, 390, 430 e 768 px, além de 1024 × 768, 1280 × 720, 1366 × 768, 1440 × 900, 1536 × 864 e 1920 × 1080. O zoom nativo do Chromium foi conferido em 100%, 125%, 150% e 200% a partir de 1366 × 768, em Início, Perfil e Insights.
- Nos seis temas, o contraste do texto do campo de mês ficou entre **11,53:1** e **14,58:1**. O contraste da borda em relação ao campo ficou entre **3,33:1** e **5,35:1**. A matriz verificou foco, Escape, seleção de mês, troca de território e limpeza de filtros. O axe-core registrou zero violações nas nove verificações da matriz, com zero erros JavaScript ou de console registrados. Gestação, Pós-parto e Menopausa também foram abertos em 390 e 1366 px, com verificação do gráfico de medições e do seu seletor de período. [Medições do Chromium](../qa/evidencias/design-polish/depois/check.json)

## Limites da validação

A inspeção mobile usou navegadores no desktop, com larguras de celular e tablet. O teclado virtual, as áreas seguras em aparelho físico e a navegação com leitor de tela físico não foram validados. A tentativa adicional em WebKit foi bloqueada pela biblioteca de sistema `libicudata.so.74` ausente. A auditoria automática complementa a inspeção visual, os testes de teclado e as verificações de movimento reduzido.

A instância local de inspeção em [127.0.0.1:3566](http://127.0.0.1:3566/) usa o banco isolado `hera_experience_test`, com as contas fictícias de Emily e Matheus. O [Insights demonstrativo](http://127.0.0.1:3566/#demo) abre diretamente. Para inspecionar uma conta vazia, use o cadastro local com outros dados fictícios.
