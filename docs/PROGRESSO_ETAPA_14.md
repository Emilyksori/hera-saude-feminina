# HERA · Etapa 14

## 14A · Auditoria

Branch `feature/fullstack-implementation`, HEAD `9e56851`, árvore inicialmente limpa. Node, Fastify, PostgreSQL e Prisma mantidos. Doze migrations versionadas e 8,8 GiB livres no início. Desenvolvimento e laboratórios em 3000, 3300, 3400, 3500 e preview sintético em 3515. A contagem histórica de 254 testes não foi usada como resultado desta etapa.

A demonstração de produto tem prioridade e um caminho separado do Insights. O contrato de preferências JSON admite extensão opcional. Registros e permissões seguem nos fluxos privados existentes.

## 14B · Fases da vida

Implementadas navegações próprias para gestação, pós-parto e climatério, com ilustrações locais, registros editáveis por data e histórico. A gestação inclui caderneta, plano de parto, preparação e cronômetro. O pós-parto inclui recuperação, bem-estar, alimentação opcional e atalhos de apoio. O climatério inclui situação informada, sintomas, ondas de calor e comparação descritiva em dois períodos de 30 dias. As telas reaproveitam o mapa corporal, Feelings, Devices, Exames, SUS e Passaporte. Os campos adicionais são opcionais no contrato existente. As notas antigas continuam pelo diário.

Pendente detalhamento educativo semana a semana, relações mais completas com as séries de sono, integração refinada dos compromissos entre caderneta e Jornada e fluxo próprio de modelos de pedidos do pós-parto. A leitura educativa do trimestre está ligada à [Caderneta Brasileira da Gestante](https://www.gov.br/saude/pt-br/assuntos/saude-de-a-z/s/saude-da-mulher/publicacoes/caderneta-brasileira-da-gestante.pdf/view), à [página de Saúde Materna](https://www.gov.br/saude/pt-br/assuntos/saude-de-a-z/s/saude-da-mulher/saude-materna) e à [Biblioteca Virtual em Saúde](https://bvsms.saude.gov.br/menopausa-e-climaterio/).

## 14C · Início

A ordem começa por saudação e rede de apoio, seguida de sentimentos, medições, fase e ação de registro. Passaporte, atalhos secundários e histórico foram movidos para **Mais recursos**. Pressão e glicose aparecem primeiro na configuração padrão de Devices. Painéis personalizados continuam com sua ordem. As regras da rede de apoio, alertas e registros foram reaproveitadas.

## 14D · Rede de apoio e acompanhante

O convite por código tem seleção de vínculo, modelos com os escopos visíveis, ajuste individual e entrega por código, QR, link, compartilhamento nativo ou WhatsApp mediante ação. Expiração e aceite continuam na API existente. O perfil de acompanhante agrupa dados pessoais, notificações, segurança e pessoas acompanhadas. O painel mostra o próximo compromisso autorizado e preserva os pedidos em primeiro plano. O fluxo antigo de convite por e-mail continua disponível para manter a compatibilidade.

## 14E · Preferências e guia

Adicionadas categorias de preferências, faixas de orçamento e orçamento personalizado. O guia usa capítulos expansíveis, exemplos de conversa e fontes oficiais. Reservas e favoritos reaproveitam os fluxos existentes. As sugestões combinam categoria, ocasião, orçamento e preferências compartilhadas, com gestos românticos apenas em vínculos compatíveis. A seleção em lote das respostas, o tratamento de restrições e o conteúdo editorial específico por capítulo ainda têm cobertura parcial.

## 14F · Bloom

O jardim tem prioridade visual e reúne as ações de cuidado, organização e doação. Impacto, coleção e campanhas ficam nas áreas correspondentes. A consulta municipal usa a cidade e UF do perfil ou uma busca manual. Curitiba oferece assistência farmacêutica e orientação de descarte. Sorocaba distingue atendimento público de retirada e doação à farmácia comunitária. Os registros guardam o município original. [Curitiba · Medicamentos](https://saude.curitiba.pr.gov.br/conteudo/medicamentos/1050), [Curitiba · Coleta](https://coletalixo.curitiba.pr.gov.br/), [Sorocaba · Programa de Medicamento Gratuito](https://saude.sorocaba.sp.gov.br/destaques/programa-de-medicamento-gratuito/), [Uniso · Farmácia comunitária](https://uniso.br/arquivos/pdf/manual-do-aluno.pdf#page=13).

## 14G · Meus medicamentos

Cadastro, edição, arquivamento reversível, retirada, histórico, horários e próxima retirada informada, com dados legados aceitos pelo mesmo contrato. A receita pode ser registrada por referência textual ou associada a um documento existente no HERA Vision. O Passaporte permite seleção individual e a tela oferece Farmácia Popular e fontes municipais. Os lembretes de retirada aparecem nos registros de medicamentos e no painel de lembretes para datas vencidas ou nos próximos sete dias.

## 14H · PDF

Padronização em A4 com margens de 3 cm à esquerda e em cima e 2 cm à direita e embaixo, títulos HERA, horário de Brasília, rodapé, páginas numeradas e corpo de 12 pt. Passaporte, plano de parto, contrações e Insights usam o gerador compartilhado. Notas privadas de sintomas e medições saíram da exportação. O Passaporte permite incluir registros selecionados das fases. Foi inspecionada uma amostra A4 sintética de três páginas e verificada a extração de texto. Cabeçalhos repetidos de tabelas e a ordem completa de todos os tipos documentais ainda não estão implementados.

## 14I · Temas e bordas

As 12 paletas preservadas receberam ajustes semânticos de borda, superfície e destaque. Uma regra global que fixava barras de navegação secundárias no rodapé passou a afetar os menus do cabeçalho. O modo móvel do Bloom usa classes diferentes para o jardim em tela cheia e para o jardim como conteúdo. O nome acessível da roda do ciclo passou a incluir o texto exibido e aceitar Enter ou Espaço.

## 14J · PWA

A flor da HERA está disponível em ICO, SVG e PNG de 16 e 32 px, junto dos ícones existentes de instalação. O botão **Instalar HERA** oferece a instalação nativa quando o navegador suporta ou instruções de instalação. Os assets e o MIME passaram no contêiner local construído com o Dockerfile de produção. No iPhone, validar em Safari físico a partir de HTTPS: abrir Compartilhar, Adicionar à Tela de Início, Abrir como App quando oferecido e Adicionar. Depois abrir pelo ícone e conferir sessão, tema, áreas seguras, navegação e logout.

## 14K · Conheça a HERA

[Entrada pública](http://127.0.0.1:3520/conheca) com Emily, Matheus e acesso separado a [Insights](http://127.0.0.1:3520/#demo). O adaptador local da HERA reaproveita as telas reais e mantém os dados apenas na memória da página. A CSP bloqueia conexões da demonstração e envios de formulário. O fluxo de pedido fictício, resposta, revogação e restauração foi verificado sem chamadas privadas. Os seis cenários usam históricos e avatares fictícios. OCR com anexos, Care completo, serviços externos e algumas operações administrativas dos módulos ainda não têm equivalentes demonstrativos.

## 14L · Autenticação e limpeza

O cadastro explica o suporte a frases e espaços, com o mesmo mínimo de 12 caracteres e os controles de senha existentes. A rotina administrativa é uma CLI com simulação, inventário, restauração verificada, invalidação de sessões e transação. A execução foi ensaiada com bancos descartáveis. O checksum divergente foi recusado; após a restauração verificada, uma conta, uma sessão e o perfil sintético foram removidos da origem. O passo a passo para publicação futura está em [Limpeza de contas](LIMPEZA_CONTAS.md). As contas existentes e a VPS permaneceram fora da execução.

## 14M · Qualidade e retomada

- Node 24. Instalação limpa com `npm ci` em diretório temporário, setup com o ambiente existente, build, lint, typecheck e `npm test` executados.
- 25 testes Node e 99 testes Vitest sem banco aprovados. Integração PostgreSQL isolada com 101 testes aprovados. Cypress consolidado com 28 testes aprovados nos sete arquivos de especificação. Aplicação reiniciada no mesmo banco de teste durante o roteiro de persistência, com sessão, jornada, dispositivos e Bloom preservados.
- Playwright Chromium verificou cinco larguras, 24 combinações claro/escuro dos tokens de contraste, PDF, apoio, revogação, localização e isolamento. O fluxo autenticado no PostgreSQL verificou a persistência da fase, retiradas e geração de convite com escopos sensíveis desmarcados.
- Axe-core verificou a entrada da banca, Home Emily e painel Matheus. A roda do ciclo foi retestada após corrigir incompatibilidade entre rótulo visível e nome acessível. WebKit não iniciou no ambiente por dependências de sistema ausentes. A instrução de instalação foi testada com user agent de iPhone no Chromium. Safari e instalação em aparelho físico estão pendentes.
- Um ensaio local da entrada pública transferiu 547 KiB em 29 recursos, com leitura em 73 ms no Chromium. É uma medição local isolada, sem simulação de rede. A amostra de PDF registrou 3 páginas A4 e 7.626 bytes.
- [Galeria de evidências](../qa/evidencias/hera-etapa-14/index.html). Evidências antigas preservadas. Banco de QA `hera_stage14_test` isolado. As 12 migrations existentes foram suficientes. Os contêineres de desenvolvimento e laboratórios originais continuam nos mesmos ambientes. A prévia 3520 usa os serviços locais `hera-stage14-api` e `hera-stage14-web` e pode ser reiniciada com `systemctl --user restart hera-stage14-api hera-stage14-web`. Espaço livre observado no encerramento de QA: cerca de 8,8 GiB.
- Para retomar o desenvolvimento local, execute `docker compose up -d --build` na raiz com o ambiente local configurado. Para reproduzir os casos desta etapa, use `HERA_TEST_ORIGIN=http://127.0.0.1:3520 node scripts/final-experience-e2e.mjs` e `HERA_TEST_ORIGIN=http://127.0.0.1:3520 node scripts/final-private-e2e.mjs` contra uma API local com `HERA_TEST=1`. Para o Insights local, a configuração inclui `HERA_DEMO=1`.

Na próxima atualização autorizada, conferir a versão do frontend e os arquivos novos no contexto de release, gerar os agregados estáticos do Insights pelo fluxo existente, validar HTTPS e PWA e executar a limpeza somente conforme o procedimento restrito.
