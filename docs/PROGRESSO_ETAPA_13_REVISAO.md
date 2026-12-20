# Etapa 13 revisada · HERA Experience

Base estrutural local em `e188d63`, branch `feature/fullstack-implementation`. O ZIP de Devices já estava fora do Git e foi preservado. O commit histórico 6309369 não está no clone local. Os arquivos versionados podem ser comparados a `e188d63` para gerar patches como `git diff e188d63 -- public/experience.css`.

## 13.1 · Estabilização e auditoria

- **Implementação observada.** Scripts clássicos carregados na ordem de `public/index.html`. `account.js` controla sessão e a fila de gravação revisionada. `app.js` renderiza as páginas privadas e abre os diálogos. `experience.js` resolve preferências e intermedeia a navegação. `feelings.js` usa o histórico privado já validado. `body-map.js` usa as regiões e a frequência da migration 012. `Net` mantém estado da rede ao trocar de tela. Devices e Bloom carregam módulos sob demanda. Vision lê arquivos localmente e pede revisão. Care, IA, SUS, Espera, Passaporte e Insights usam seus próprios renderizadores.
- **Auditoria visual.** As regras de componente em `experience.css` são aplicadas depois dos módulos. A regra de `.exAuthSplit .exSheet` anulava o arredondamento mobile definido no mesmo arquivo. A transição compartilhada reiniciava a barra de progresso em toda troca, inclusive nas telas imediatamente disponíveis. O estado Suave era tratado da mesma forma que Completo na navegação. A personalização de seções já existia no JSON por conta, mas a home restaurada não a consumia.
- **Referências.** A primeira URL de navegação levou a uma página de erro. As quatro restantes foram abertas como imagens verificadas a partir dos pins canônicos. A barra inspirou a continuidade do indicador ativo. As referências públicas inspiraram a passagem da ilustração para o formulário. A de sentimentos reforçou o personagem central. Os PNGs de `docs/referencias` são imagens válidas. `referencias/experience/login.html` é HTML e ficou fora da análise visual.
- **Skills.** Lidos os arquivos completos de Impeccable 4.13.16 e Emil Design Engineering e carregado o contexto local de Impeccable. Impeccable orienta refinamento sobre a composição existente, hierarquia, contraste e escopo. Emil orienta movimento curto para mudanças frequentes, continuidade por direção, interrupção e foco imediato no teclado.
- **Gate.** 29 capturas reais antes da edição visual, registradas em [antes](../qa/evidencias/hera-experience-revisao/antes/). Inspeção do público, home, Essencial, seletor de tema, carrossel e mapa. Instalação com Node 24.19.0, setup, build, lint e tipos aprovados. 124 testes sem banco e 100 integrações PostgreSQL aprovados. Playwright Experience e axe-core passaram nas telas cobertas. Banco sintético do preview com 12 migrations aplicadas. 9,4 GiB livres no início. 3000, 3300, 3400, 3500 e 3515 ativos. Próximo passo é ajustar os componentes de tema e acessibilidade.

## 13.2 · Temas e acessibilidade

Os controles de temas mantêm os radios nativos e mostram rótulo e seleção na mesma linha. O foco também destaca o cartão. Os tokens de tempo e curvas ficam em `experience.css`. A resposta de pressão usa a propriedade individual `scale` para preservar transformações de componentes. A seleção em movimento Completo anima somente a amostra. Impeccable orientou alinhamento, contraste e escopo da galeria. Emil orientou duração de 140 ms, transformações interrompíveis e resposta estática pelo teclado. A inspeção encontrou um seletor mais específico que bloqueava a grade e o ajuste foi retestado.

Gate aprovado em Chromium, axe-core, 24 variantes de contraste e 40 combinações de rota e largura cobertas pelo teste. [Galeria após a revisão](../qa/evidencias/hera-experience-revisao/13.2/galeria-temas.png). Arquivos de código `public/experience.css` e `public/experience.js`. A automação prévia aceitou destino separado para as capturas. Próxima ação é revisar boas-vindas e cadastro.

## 13.3 · Entrada, login e cadastro

A composição mantém a ilustração da HERA no mesmo painel desktop e a amplifica nas boas-vindas mobile. O formulário recupera a borda superior arredondada e o recorte do login favorece os rostos. O mesmo nó de imagem atravessa as etapas. E-mail e nome em edição sobrevivem a um retorno dentro do fluxo em memória. Senhas continuam fora do armazenamento do navegador. A recuperação usa a rota existente e informa a indisponibilidade quando o servidor não tem SMTP. Nenhuma conta antiga recebe onboarding extra.

Impeccable orientou a passagem imagem-formulário e o destaque dos botões. Emil orientou a continuidade da imagem e a preservação de foco. Após inspeção, o acesso à recuperação foi alinhado com o cadastro abaixo da ação principal. Teste registra exibir e ocultar senha, voltar da recuperação, campos e recorte estável, etapas, movimento reduzido e os fluxos privados cobertos. Arquivos `public/experience.js`, `public/experience.css`, `scripts/experience-e2e.mjs`. [Capturas da subetapa](../qa/evidencias/hera-experience-revisao/13.3/). Próximo passo é refinar a reação dos personagens e a seleção no mapa.

## 13.4 · Feelings, mapa e registro

As silhuetas da família emocional foram mantidas. Cada gesto ganhou uma expressão complementar e o carrossel acompanha o deslocamento real do dedo. O movimento cessa ao ocultar a página e a seleção por teclado permanece imediata. A mudança de vista corporal mantém a seleção em ambas as vistas e anuncia a quantidade marcada. O fluxo menstrual mostra até três gotas junto ao seletor nativo.

Impeccable orientou o contraste da marcação, a diferença entre personagem principal e adjacentes e a persistência do nome abaixo da imagem. Emil orientou captura do ponteiro, deslocamento limitado, velocidade do gesto, cancelamento e animações por parte. O gate em Chromium passou com gesto de toque, teclado, dez animações, movimento reduzido, seleção múltipla, gravação privada e verificação do mapa e das gotas. [Grade e mapa](../qa/evidencias/hera-experience-revisao/13.4/). Arquivos `public/feelings.js`, `public/body-map.js`, `public/app.js`, `public/experience.css` e `scripts/experience-e2e.mjs`. Próxima ação é ligar preferências da home e refinar as transições de rota.

## 13.5 · Início, navegação e continuidade

A home Completa mantém a saudação, Passaporte, fase, atalhos, resumos, registros, apoio e medições. A seleção rápida de sentimentos abre registro privado. No Essencial, quatro ações aparecem antes dos resumos. O menu Registrar abre acessos existentes em um diálogo que se encaixa no rodapé no celular. A personalização usa as preferências já validadas do diário. Setas e arraste reorganizam atalhos, e o padrão preserva as três escolhas legadas. Até três indicadores aparecem de imediato e os demais continuam no painel recolhível. O botão Voltar recupera as rotas privadas e a nova direção é comunicada por deslocamento curto.

Impeccable orientou encaixe móvel, hierarquia das ações e distinção entre o registro privado e o check-in da rede. Emil orientou a posição deslizante na barra, respostas de pressão e um único coordenador de transições. Após a inspeção, a largura dos personagens rápidos foi limitada e o Essencial passou a mostrar as ações antes do Passaporte. O gate cobriu 80 combinações de rota e largura, 24 variantes de contraste, axe-core, retorno, navegação rápida, foco, recuperação das preferências e acesso à medição pelo menu. A revisão de movimento independente aprovou a entrada desktop no recorte e nas condições medidos. [Capturas](../qa/evidencias/hera-experience-revisao/13.5/) e [quadros de movimento](../qa/evidencias/hera-experience-revisao/movimento/).

Arquivos `public/app.js`, `public/experience.js`, `public/experience.css`, `public/sus.js`, `public/feelings.js`, `public/community.js`, `public/devices.js` e `scripts/experience-e2e.mjs`. Próximo passo é validar os módulos, a persistência e consolidar as evidências.

## 13.6 · Módulos, PWA e encerramento

Impeccable orientou a revisão das capturas em oito larguras, a hierarquia do Essencial e o escopo das regras de Bloom, Devices e Support. Emil orientou o refinamento do envelope, a suspensão do movimento do jardim fora de vista, a saída de diálogos e a barra limitada às esperas reais. A revisão independente aprovou a entrada de boas-vindas ao login por clique em 1000 × 760, com e sem movimento. O fluxo público preserva a mesma imagem e os controles ficam disponíveis durante a entrada.

A inspeção encontrou quebra de palavras nas ações do Essencial e pouco acesso ao botão de salvar na personalização. As ações passaram a usar uma coluna abaixo de 420 px e a organização ganhou rodapé de ações. Corrigido também o teste de persistência, que reaproveitava o identificador retornado na leitura em uma gravação com contrato estrito. O teste passou com o identificador fora do objeto de preferências.

### Validação final

| Verificação | Resultado observado |
| --- | --- |
| Instalação, build, lint e tipos | Passaram com Node 24.19.0 |
| Testes sem banco e integrações | 124 sem banco e 100 integrações PostgreSQL |
| Cypress | 28 cenários regulares e dois adicionais para IA indisponível e Ollama local |
| Playwright Experience | 80 combinações de rota e largura da titular e 15 da acompanhante. Histórico, navegação rápida, seleção pelo toque, preferências, manifesto e transições aprovados |
| Acessibilidade | 24 variantes de contraste. Axe-core sem violações nas regras e estados auditados. Essencial com texto extra grande testado a 320 px |
| Capturas | 29 antes, 50 depois em Chromium 161 e 50 em WebKit 27.2. Nenhum erro JavaScript ou transbordamento horizontal nessas amostras posteriores |
| Módulos | Bloom, Devices, Support e Support com Devices passaram. OCR de visores manteve 26 campos exatos e três sem preenchimento para revisão |
| Persistência | Reinício do PostgreSQL sintético verificado. Registros, mapa, sentimentos, temas e atalhos permaneceram na sessão existente e após novo login |
| PWA | Manifesto standalone, ícones e Apple Touch Icon verificados. Cache Storage vazio durante o teste |

Em uma execução Chromium local, o Insights sintético registrou 32 ms até DOMContentLoaded e 527.789 bytes em 29 recursos. A baseline registrou 27 ms e 508.160 bytes em 29 recursos. Na amostra de abertura de Exames a 390 px, 19 intervalos tiveram média de 16,7 ms e máximo de 16,8 ms. Em Devices, o heap observado foi de 5.588.415 bytes. Estes valores são amostras do notebook e não representam a performance da VPS ou do iPhone.

Bancos sintéticos separados para integração e preview. O banco do preview tem 12 migrations aplicadas. Nenhuma migration nova foi criada. Verificadas as portas 3000, 3300, 3400, 3500 e 3515. Apenas o contêiner PostgreSQL de QA foi reiniciado para persistência. As unidades temporárias na porta 3518 foram encerradas. O preview continua em [localhost:3515](http://localhost:3515). Espaço livre medido ao final de 9,0 GiB e evidências de aproximadamente 106 MiB.

### Evidências e continuidade

- [Comparativos, 12 temas, 10 personagens e vídeos](../qa/evidencias/hera-experience-revisao/index.html)
- [Logs de execução](../qa/evidencias/hera-experience-revisao/execucao/) e [inventário completo](../qa/evidencias/hera-experience-revisao/arquivos.txt)
- [Casos e critérios de aceitação](../qa/docs/casos_de_teste_hera_experience_revisao.md) e [sistema de movimento](MOTION_DESIGN.md)
- [Roteiro no iPhone físico](ACESSIBILIDADE.md#validação-em-safari-no-iphone) e [instalação PWA](PWA.md)

WebKit rodou no notebook com bibliotecas compatíveis em diretório isolado. Safari físico, VoiceOver, câmera e instalação real da PWA seguem para homologação em iPhone. A revisão visual e de movimento é amostral. A preferência de tema atualiza texto e superfícies juntos e usa a amostra local para o feedback animado. Tutoriais por cima da interface e ilustrações adicionais para todos os campos permanecem fora desta rodada. Para retomar, use o [roteiro de testes](TESTES.md#etapa-13-revisada) e verifique o estado com `git status --short`.

### Acabamento de HERA Support

A revisão do Impeccable identificou bordas laterais na medição compartilhada e no pedido de ajuda. As duas superfícies usam contorno completo. O pedido conserva o rótulo e recebe um contorno quente. A regra de texto legada do Bordô foi ajustada para o pedido herdar a cor semântica atual. Em Chromium a 390 px, o menor contraste entre texto principal e superfície medido nas duas amostras foi 10,30:1. [Tema claro](../qa/evidencias/hera-experience-revisao/depois/support-contornos-light.png) · [Tema escuro](../qa/evidencias/hera-experience-revisao/depois/support-contornos-dark.png).

## 13.6 · Fechamento dos itens de interface

A ajuda contextual agora está disponível na navegação privada pelo rodapé. Ela prioriza os tutoriais da rota, mantém os oito assuntos do roteiro e mostra uma instrução por vez, com progresso e foco. O teste abre, navega e fecha o tutorial de pressão, verifica o foco de retorno e confirma que a revisão do diário não mudou. Os formulários preservam os campos nativos e ganharam pistas visuais de sintomas, contracepção, fases da vida e sono. Devices mostra energia percebida com uma bateria vinculada ao valor digitado e esclarece a origem dos dados. Bloom usa pictogramas locais de produtos físicos junto à categoria. A primeira captura detectou um espaço vazio no formulário do Bloom. A versão posterior mostrou o pictograma alinhado ao seletor.

Impeccable orientou o uso de um pictograma pequeno ao lado do campo, a hierarquia dos tutoriais e a comparação com as telas restauradas. Emil orientou a abertura de seções e avisos com movimento breve e o preenchimento da bateria com transição interrompível no modo Completo. A mudança de categoria, o registro e o foco são imediatos. O movimento tem caminho estático por teclado e redução de movimento.

| Requisito da etapa | Verificação |
| --- | --- |
| Estrutura, navegação e modos | Início, cinco abas da titular, acompanhante, Essencial, preferências salvas, histórico e foco. Playwright Experience |
| Care, IA, Vision, SUS e Passaporte | Filtros e análise, caminhos de IA, OCR e revisão, espera, PDF seletivo e dados privados. Cypress e integrações |
| Bloom, Devices, Support e Alerta | Canvas e edição, doação e revisão, OCR, dados de origem, convites, consentimento, simulação e revogação. Suítes dedicadas e Cypress |
| Ilustrações e entradas | Formulário de produto, energia e sono, Feelings, mapa, login, cadastro, abertura de modal e tutoriais. Chromium, capturas e gravação |
| Acessibilidade | Axe-core sem violações nas regras executadas, inclusive contribuição, energia, tutorial e Minha espera. 24 variantes de contraste, oito larguras e Essencial com fonte extra grande |
| Persistência e PWA | Persistência verificada com reinício na rodada anterior deste mesmo trabalho. Contratos, manifesto e ícones mantidos. Instalação em aparelho requer homologação física |

Foram repetidos build, lint, tipos, 124 testes sem banco, 100 integrações, regressão Cypress regular e Playwright. O teste de IA local com modelo e o cenário real sem adaptador estão registrados na execução anterior da revisão. O registro de logs não soma a matriz de resoluções como casos funcionais independentes. O notebook não listou um iPhone conectado. Safari físico, VoiceOver, câmera e instalação em aparelho são pendências de homologação, com [passos documentados](ACESSIBILIDADE.md#validação-em-safari-no-iphone). Um link original do Pinterest continua indisponível. O tema aplica as cores de conteúdo e superfície juntas para evitar quadros intermediários com contraste insuficiente.

[Galeria de fechamento](../qa/evidencias/hera-experience-revisao/index.html#fechamento) · [Casos de QA](../qa/docs/casos_de_teste_hera_experience_revisao.md) · [Inventário](../qa/evidencias/hera-experience-revisao/arquivos.txt).

A galeria atual tem 29 capturas da baseline, 57 novas em Chromium 161 e 57 em WebKit 27.2, sem transbordamento horizontal ou exceção JavaScript nessas amostras. O relatório da última coleta registra 57 ms até DOMContentLoaded e 531.071 bytes transferidos em 29 recursos no Insights sintético. Na amostra de Exames a 390 px, a primeira oportunidade de renderização ocorreu 4 ms após a solicitação da rota e o maior intervalo entre callbacks de quadro foi 16,8 ms. São amostras locais do navegador, sem equivalência direta à renderização em telefone físico. As evidências ocupam cerca de 134 MiB e o disco tinha 9,0 GiB livres na última leitura.

## Menu da conta e acabamento mobile

A foto abre um menu com Configurações, Aparência e temas, Segurança e acesso, Ajuda e Sair. Aparência e acessibilidade aparecem no topo das configurações, com os temas dentro do diálogo existente. Abrir e salvar o seletor mantém as alterações ainda em edição no formulário de perfil. Uploads usam o seletor nativo com rótulo, formatos e foco visível. Campos de data ganharam um calendário expansível com os mesmos limites de data do campo nativo. A Linha do Tempo ganhou filtros arredondados e indicação de seleção.

O menu inferior móvel usa o recorte e o ícone elevado como referência, com a paleta da HERA e os destinos originais. Feelings amplia o personagem central e amplia a resposta ao passar o cursor. Bloom ganhou ícones para as cinco seções, cada um com uma reação curta. A marca entra em uma animação de dois segundos sem bloquear o uso. Contas novas recebem uma introdução opcional de três passos com a arte de boas-vindas e instruções conforme o tipo de conta.

Impeccable orientou a hierarquia dos ajustes e os controles de envio e calendário. Emil Design Engineering orientou o movimento da seleção inferior, a abertura de controles e os gestos localizados. A rodada de testes foi omitida a pedido da responsável. Foram atualizados os seletores existentes nos roteiros que interagem com o avatar, os temas e o primeiro cadastro.
