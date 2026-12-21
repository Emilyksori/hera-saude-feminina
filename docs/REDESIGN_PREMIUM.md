# Redesign premium da HERA

O commit `54719fb96714890a5e3d2fba4e9d73769b861726` é a referência da branch local `redesign/hera-premium`. A referência também foi extraída para validação independente antes da edição.

## Inventário da referência

| Superfície | Funcionalidades e contratos auditados |
| --- | --- |
| Entrada, onboarding e conta | Boas-vindas, cadastro titular/acompanhante, login, recuperação e troca de senha, logout, exclusão, consentimento independente, perfil, tema, avatar, objetivos e fases. Sessão por cookie e estado de conta via API. |
| Experiência | Modo Completo/Essencial, tamanho de texto e toque, movimento, claro/escuro/sistema, 12 IDs de paleta, atalhos reordenáveis, seleção de equipamentos e interesses, ajuda, guia, tour, instalação e histórico de navegação. |
| Início e diário | Saudação e data de São Paulo, atalhos e personalização, registros privados, questionário emocional, personagens animados, mapa corporal, edição/exclusão de sintomas, frequência, escala, contexto e impactos, filtros, calendário, resumos por período e escalas. |
| Ciclo e fases | Inícios, duração, previsão condicionada a dois registros, janela fértil estimada e pausas conforme método, contracepção, registros íntimos, notas privadas, gestação, caderneta, contrações, plano de parto, pós-parto, climatério, diário e exportação. |
| Jornada SUS | Jornadas e etapas com histórico, renovação/arquivamento, busca e favoritos de unidades, horários, vagas e esperas como registros pessoais, lembretes no app, listas de preparo, barreiras e relatos, dignidade menstrual, direitos e programas, encaminhamentos, acompanhamento rápido, medicamentos, retiradas e links oficiais. |
| Passaporte, Care e AI | Seleção explícita de campos/itens, relatório com prévia e PDF, resumos por fase e impacto, gráficos, dúvidas, rascunho revisável e local quando habilitado, avisos sobre diagnóstico e atendimento, sem escrita automática no diário pelo assistente. |
| Exames e Vision | Câmera e arquivo, texto e PDF local com Tesseract/PDF.js, revisão explícita, candidatos por página, duplicatas, unidades, edição/exclusão, anexos opcionais, resultados manuais, filtros e busca da linha do tempo, gráficos, armazenamento do texto aprovado. |
| Dispositivos | Cadastro e medições manuais, OCR, importação CSV/Apple Health e arquivos locais, revisão, filtros, histórico, tendências, gráficos e alertas demonstrativos, origem/unidade e permissões. |
| Bloom | Canvas, luz, biomas, plantas e recompensas por contribuições declaradas, inventário e coleção, interação, edição, arraste, organização, zoom, expansão, períodos, histórico, metas, ajuda, doações, campanhas, OCR de comprovante e exportação/compartilhamento optativo. |
| Rede de apoio | Vínculos, convites, links/QR, escopos revogáveis, pedidos, carinho, itens e permissões, notificações, cenários de treinamento, visão do acompanhante, guias e favoritos. |
| Gestão | Gestão real e demonstração, agregados autorizados, filtros, indicadores e séries, mapa CNES e território, supressão de grupos pequenos, metodologia, relatórios, auditabilidade e exportações CSV/PDF. |
| Infraestrutura e armazenamento | HTML e scripts clássicos em ordem, módulos dinâmicos de Bloom/dispositivos, Fastify, Prisma, PostgreSQL, 12 migrations, anexos, revisão de gravação concorrente, OpenAPI, porta 3000, `/healthz`, SMTP opcional e serviços locais de QA. Assets, OCR e licenças localizados em `public/`. |

As entradas públicas, manipuladores de eventos, renderização dinâmica, estados de persistência, rotas Fastify, modelos Prisma e suites em `backend/tests/`, `cypress/` e `scripts/` foram usados para rastrear os fluxos entre camadas. Dados de QA seguem [TESTES.md](TESTES.md).

## Validação de referência

A primeira suíte Playwright da etapa 13 passou pela entrada, login, etapas do cadastro e movimento reduzido. Parou no seletor `.home .top`, que já não existia no Início da etapa 14. As quatro suítes de integração passaram com 101 testes.

## Matriz antes e depois

| Funcionalidade | Referência | Redesign | Verificação efetiva |
| --- | --- | --- | --- |
| Início e navegação | Painel de registros, atalhos e preferências. SUS na barra anterior. | Jornada ativa e ação registrada no Início. SUS no centro do dock flutuante. Acesso aos demais destinos pelo dock, atalhos e conta. | Capturas antes/depois. Matriz de seis temas, cinco destinos e três larguras em Chromium e WebKit, com checagem da posição do SUS, ausência de overflow e ícone no estado ativo. |
| Aparência | 12 paletas, quatro IDs clássicos de compatibilidade, modos de leitura e movimento. | Seis temas na primeira escolha. As 12 paletas anteriores e o controle claro/escuro/sistema ficam na seção clássica. | Cypress conferiu as quatro paletas clássicas. Playwright conferiu os tokens exatos dos seis temas, gravação no PostgreSQL, recarga da preferência e memória do tema da gestão no navegador. |
| Ciclo e diário | Círculo numérico, diário mensal, histórico, previsão e janela fértil condicionadas aos registros e ao método. | Órbita selecionável com indicadores de hoje, fluxo registrado e janela estimada. Previsões e calendário mensal continuam usando os dados anteriores. | Duas menstruações registradas em conta vazia, 28 marcas, seleção por teclado, releitura após mudar de tema. Cypress conferiu sintomas, ciclo, anexos privados e novo login. |
| Fases da vida e medicamentos | Gestação, plano, pós-parto, climatério, notas, cadastro e retiradas. | Formulários e telas com os mesmos tokens. O destino Ciclo abre a fase selecionada no perfil. | Roteiro de fase e medicamentos da etapa 14. Roteiro histórico também confirmou transições, preferências de movimento e histórico dos personagens. |
| Jornada SUS | Ferramentas de atendimento, listas e etapa pessoal vinculada, busca de unidades, esperas, direitos, barreiras e dignidade. | Próximo passo visível no Início, destaque na navegação, jornadas ativas acima da introdução quando há registros e linha do tempo com tokens do tema. | Cypress conferiu busca, edição, etapas, espera, retorno, barreiras, dignidade e exportação seletiva. Playwright comparou a ação gravada com a exibida no Início. |
| Passaporte, Care e AI | Revisão antes de exportar ou gerar rascunho, seleção explícita e PDF, operação com e sem IA. | Controles, resumos, gráfico e PDF no fluxo existente. | Cypress conferiu estados vazios, seleção, prévia/PDF, rascunho revisável, cancelamento e operação sem Ollama. |
| Exames e OCR | HERA Vision com câmera, imagem, PDF textual/digitalizado, revisão, resultados, anexo e histórico por tipo. | Painel de leitura, linha do tempo logo após digitalização no celular e lado a lado no desktop. | Cypress conferiu PDF textual e digitalizado, imagem inclinada, resultado corrigido, histórico, rejeição de arquivo e passaporte. Playwright verificou o controle da câmera e o fechamento do modal por teclado. |
| Bloom | Jardim Canvas, progressão, plantas, inventário, organização, doação, apoio, exportação e metas. | Atmosfera e pétalas no cenário ao vivo, controles visuais integrados ao tema. | Suíte Bloom conferiu contribuição, broto, muda, rega, arraste, organização, inventário, progresso, exportação e releitura após novo login. Integração e teste pós-reinício conferiram a persistência. |
| Dispositivos | Medições, OCR de visores, revisão de importação CSV e Apple Health, gráficos e exportação. | Formulários, abas e superfícies com o sistema compartilhado. | Suíte Devices conferiu 20 combinações de layout, dez visores sintéticos, revisão, CSV/XML, PDF, persistência, simulação e isolamento entre contas. |
| Conta, rede e acompanhante | Cadastro e preferências, metadados do vínculo, escopos revogáveis, convite com QR, pedidos e itens autorizados. | Entrada, onboarding, perfil, formulários e navegação de acompanhante usam o sistema visual. | Cypress conferiu cadastro, preferências, autenticação, convite, resposta e revogação. Teste da etapa 14 conferiu vínculo e entrega explícita. |
| Observatório | Indicadores autorizados, limiar de supressão, mapa, metodologia e exportações. | Superfícies e escalas temáticas, mantendo a navegação de gestão. | Integração PostgreSQL conferiu agregados e supressão. Cypress conferiu mapa, filtros, teclado, erro e exportações. Playwright verificou as seis aparências da demonstração. |
| Dados e infraestrutura | PostgreSQL, sessão, estado versionado, licença do OCR e arquivos locais. | A validação aceita os novos IDs sem converter os anteriores. As fontes são servidas localmente com MIME de WOFF2. | 101 testes de integração, conferência do conteúdo e MIME servidos, releitura e novo login após reinício do PostgreSQL de teste. |

## Arquivos modificados

| Arquivo | Alteração |
| --- | --- |
| `DESIGN.md`, `docs/REDESIGN_PREMIUM.md` | Direção visual, inventário, comparação e validação. |
| `public/index.html`, `public/hera.webmanifest`, `public/experience.css`, `public/premium.css` | Folha de estilos, tema inicial e da abertura instalada, tipografia, tokens, navegação e composição responsiva. |
| `public/manrope-latin.woff2`, `public/sora-latin.woff2`, `public/cormorant-garamond-latin.woff2`, `public/*-OFL.txt` | Fontes locais e três licenças SIL Open Font License. |
| `public/experience.js`, `public/sus.js` | Galeria de seis temas, acesso às paletas clássicas, dock, ícones e persistência das escolhas. A chave `hera.insights.appearance` contém somente paleta/aparência do Observatório neste navegador. Preferências de titular e acompanhante continuam no registro da conta. |
| `public/app.js`, `public/jornada.js` | Novo Início, proximidade entre digitalização e histórico, círculo de ciclo e consulta da jornada ativa pela rota existente. A apresentação reutiliza os limites da janela estimada e distingue os registros pessoais. |
| `public/bloom.js`, `public/bloom-art.js` | Aplicação do tema ao céu e às pétalas do Canvas. O terreno, os itens, as interações, a evolução e a renderização do PNG mantêm o fluxo anterior. |
| `public/gestao.js` | Aparência acessível no painel e uso de tokens para as faixas do mapa. Limiares, dados, filtros, exportações e permissões continuam nos contratos existentes. |
| `backend/src/validation.ts` | IDs numéricos 12–17 aceitos na validação das preferências. Os IDs 0–11 permanecem como foram gravados. O campo armazenado continua no mesmo JSON. |
| `scripts/serve.mjs`, `scripts/verify.mjs` | MIME e conferência dos arquivos das fontes e da folha de estilo. |
| `cypress/e2e/core.cy.js`, `scripts/experience-e2e.mjs`, `scripts/final-private-e2e.mjs`, `scripts/support-e2e.mjs` | Atualização dos seletores para o dock, as paletas clássicas e o convite existente em duas etapas. |
| `scripts/premium-e2e.mjs` | Roteiro comparativo, checagem visual, contraste de tokens, navegação, persistência e gestão sintética. |

## Repetir a matriz

Use apenas uma API de teste em loopback, com `test: true` em `/api/health/db` e banco PostgreSQL isolado.

```sh
HERA_TEST=1 HERA_QA_ORIGIN=http://127.0.0.1:3566 \
  HERA_QA_EVIDENCE=/tmp/hera-premium-capturas/chromium node scripts/premium-e2e.mjs
```

O parâmetro `--antes` usa o mesmo roteiro com a versão `54719fb` em uma instância separada. Use `--webkit` para WebKit. A variável opcional `HERA_AXE_PATH` aponta para axe-core local. No Chromium, a auditoria automática final de Eclipse e Terracota nas cinco telas principais não apontou violações. Verificações manuais com VoiceOver, Safari em iPhone físico, câmera física, instalação no aparelho e Ollama real exigem seus respectivos ambientes de homologação.

## Resultado da regressão

- Node 24 com `npm ci`, `npm run setup`, `npm run build`, `npm test`, `npm run lint`, `npm run typecheck` e verificação de arquivos servidos.
- 101 integrações PostgreSQL em quatro suítes. O teste de persistência também passou após reiniciar o PostgreSQL exclusivo de QA.
- 28 cenários Cypress em sete arquivos, mais o cenário separado de indisponibilidade do Ollama.
- Roteiro histórico de experiência concluído com os seletores atualizados. Foram verificadas 80 combinações de tela e largura da titular, 24 variantes clássicas de contraste e 15 combinações do acompanhante.
- Playwright conferiu a matriz principal em Chromium e WebKit. As capturas comparativas e dos temas ficam em `/tmp/hera-premium-capturas/`.

## Ajuste da página Ciclo

A visão diária do modo Ciclo adota o anel de discos e crescentes, a data selecionável na faixa semanal e o painel educativo Ritmo hormonal. As curvas são ilustrações independentes dos registros. O anel, a previsão em dias e a janela estimada reutilizam as datas e condições do sistema. O atalho no centro do anel abre o editor dos inícios menstruais.

Os três blocos de registro são Contracepção, Intimidade e Sintomas. A faixa semanal dá acesso ao calendário mensal, e o histórico continua acessível junto aos registros. Sentimentos continua no menu Registrar do Início. A alteração de apresentação e os testes correspondentes estão em `public/app.js`, `public/premium.css`, `scripts/premium-e2e.mjs` e `scripts/experience-e2e.mjs`.
