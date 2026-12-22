# Validação local da HERA

Use Node.js 24, PostgreSQL 17 e apenas dados sintéticos. Deixe SMTP sem configuração. Preserve o desenvolvimento em 3000 e use a [pilha isolada em 3300](#quando-as-portas-de-desenvolvimento-já-estiverem-ocupadas). Os comandos com a porta 3000 abaixo são alternativas apenas para máquinas sem a pilha de desenvolvimento. Os downloads e as capturas do Cypress ficam em diretórios ignorados pelo Git.

## Verificações sem banco

```sh
npm ci
npm run setup
npm run build
npm test
npm run lint
npm run typecheck
```

O build gera o cliente Prisma e compila o backend. Os testes verificam os scripts clássicos, os arquivos servidos, o OCR e suas licenças, a rota de saúde, a virada do ano em São Paulo, o isolamento da IA e a evolução do Bloom.

## Integração e navegador com PostgreSQL local

Use uma sessão de terminal dedicada. Configure `DATABASE_URL` localmente para um banco vazio exclusivo de testes com nome terminado em `_test`, por exemplo `hera_test`. Verifique o destino **antes** de executar migrations. O comando de migração também é usado fora de testes e não verifica esse sufixo.

```sh
export HERA_TEST=1
export APP_ORIGIN=http://localhost:3000
export SMTP_URL='' MAIL_FROM=''
npm run migrate
npm run test:integration
npm run dev
```

Em outro terminal, na raiz do mesmo projeto, execute os comandos a seguir. Use a mesma configuração do banco ao executar os testes que dependam dele.

```sh
export HERA_TEST=1
npm run verificar
npm run test:e2e
npm run test:persistence -- --local
```

- `npm run verificar` compara arquivos por SHA-256 e confere o tipo MIME do WebAssembly.
- As integrações usam Fastify com PostgreSQL. Cobrem contas vazias, autenticação e troca de senha, recuperação com token sintético, permissões, isolamento, conflitos entre abas, anexos, apoio e agregados. Removem as próprias contas ao final.
- O Cypress usa Electron. No arquivo `core.cy.js`, o cenário principal gera a imagem no navegador e lê o PDF salvo. O segundo alterna entre titular e acompanhante. Ambos excluem as contas ao final do fluxo. Após interrupção, pode haver dados sintéticos remanescentes no banco de teste.
- O Cypress e o teste de persistência conferem `test: true` em `/api/health/db` antes de criar contas. Esse marcador depende de `HERA_TEST=1` no backend fora de produção. Confira também se a API aponta para o banco isolado.
- Para o teste local de persistência, reinicie **somente o PostgreSQL de teste** durante a espera de 15 segundos indicada no terminal. Em uma instalação com `pg_ctl`, use `pg_ctl -D "$PGDATA_TESTE" restart -m fast` com a pasta do cluster isolado. Confirme a troca de processo no log do PostgreSQL. Sem o reinício, a execução só confirma a releitura dos dados e a sessão.
- Encerre o servidor com Ctrl+C e feche os terminais de teste.

## Validação em Docker

Use um terminal dedicado na raiz do projeto. O projeto `hera-test` mantém seu próprio volume `hera-test_pgdata`. Se a pilha de desenvolvimento estiver ativa, siga o roteiro isolado de 3300 abaixo sem exportar as variáveis de 3000. A porta do PostgreSQL permanece interna.

```sh
export HERA_TEST=1 APP_ORIGIN=http://localhost:3000
export SMTP_URL='' MAIL_FROM=''
docker compose -p hera-test config --quiet
docker compose -p hera-test up -d --build --wait
docker compose -p hera-test ps
curl -fsS http://localhost:3000/healthz
curl -fsS http://localhost:3000/api/health/db
```

Confira se os três serviços estão saudáveis e se a API retorna `{"ok":true,"test":true}`. O navegador e o teste de persistência usam o banco `hera` do projeto `hera-test`. Para rodar também as integrações do Vitest no Docker, use um segundo banco, `hera_test`, dentro desse mesmo projeto. Crie-o apenas na primeira execução no volume de testes.

```sh
docker compose -p hera-test exec -T postgres createdb -U postgres -O hera hera_test
```

O comando abaixo monta os testes em modo de leitura e troca o nome do banco somente no contêiner temporário. Use uma shell compatível com POSIX.

```sh
docker compose -p hera-test run --rm --no-deps -T \
  -v "$PWD/backend/tests:/app/backend/tests:ro" backend sh -ec '
    test "$HERA_TEST" = 1 && test -z "$SMTP_URL" || exit 1
    export DATABASE_URL="${DATABASE_URL%/*}/hera_test"
    npm run migrate && npm run test:integration'
```

Com a pilha de teste ativa, confira a interface e a persistência.

```sh
npm run verificar
npm run test:e2e
npm run test:persistence
docker compose -p hera-test exec -T backend node_modules/.bin/prisma migrate status
docker compose -p hera-test stop
```

Sem `--local`, o teste reinicia e recria os serviços de `hera-test`, preserva o volume e confirma o episódio com fase e intensidade zero, o documento, o resultado manual e a correção de OCR na sessão original e após novo login. Mesmo se um teste falhar, pare a pilha antes de voltar ao desenvolvimento. Preserve os volumes e feche o terminal de teste para não reutilizar `HERA_TEST=1`.

## Roteiro de conferência visual e funcional

Confira a interface em 360 e 390 px. Os conteúdos da conta variam conforme os registros. Verifique também a navegação por teclado, o foco nos diálogos e a legibilidade dos botões.

| Fluxo | Resultado esperado |
| --- | --- |
| Cadastro e perfil | A conta começa vazia. O consentimento para gestão começa desmarcado. Confira Bordô, Azul, Rosa e Original, edite apelido e cidade, saia e entre de novo. |
| Diário e ciclo | Registre e edite um sintoma, altere o período do resumo e registre o primeiro dia de fluxo. Confira o círculo do ciclo e as anotações privadas ao mudar de fase. |
| Exames e OCR | Use uma imagem sintética com “Especialidade: Ginecologia” e “Data: 10/12/2025”. Revise os campos. Teste salvar só o texto e, em outro documento, incluir a imagem. Exclua o documento e confira a linha do tempo. |
| Consulta e SUS | Registre um resultado com unidade. Marque e desmarque o documento. Compare a prévia e o PDF, incluindo os campos privados somente quando escolhidos. Adicione um acompanhamento e confira os lembretes. |
| Bloom e dispositivos | Campanha empresarial e contribuição cancelada não geram plantas pessoais ativas. Confira a animação com doações pessoais declaradas. Registre manualmente uma medição com unidade, horário e origem. |
| Apoio | Use duas contas. Aceite o convite, confira a prévia com um campo desmarcado e envie o pedido. Teste resposta, vencimento, revogação e recusa. Atualize a tela da outra conta para confirmar. |
| Gestão | Com perfil de gestão de teste, consulte mês e cidade sem dados. O CSV só aparece com agregados disponíveis. As integrações verificam grupos de 9, 10, 19 e 20 participantes e a retirada de consentimento. |
| Concorrência | Abra a mesma conta em duas abas. Salve em uma e altere na outra. Confira o aviso de conflito e recarregue a segunda aba para ver a gravação confirmada. |

## QA do HERA Vision

A porta 3000 pertence ao desenvolvimento com Vision e Care. Para testes com gravações use a pilha isolada descrita abaixo. Após a hospedagem na VPS, execute em homologação os [casos manuais de câmera, iPhone e Safari](../qa/docs/casos_de_teste_ocr.md#homologação-manual-após-a-hospedagem-na-vps), incluindo o CT-OCR-020. Registre os resultados por dispositivo no [controle de execução](../qa/docs/controle_de_execucao.md). Os quatro casos estão pendentes.

Consulte os [casos CT-OCR](../qa/docs/casos_de_teste_ocr.md), o [controle de execução](../qa/docs/controle_de_execucao.md) e o [registro de bugs](../qa/docs/bugs_encontrados.md). Use exclusivamente as [massas sintéticas](../qa/fixtures/). Rode as verificações sem banco e o roteiro Docker acima. O `npm test` inclui o parser e os filtros. O Vitest de integração exige `hera_test`. O Cypress usa a API de testes e aceita `npm run test:e2e -- --spec cypress/e2e/vision.cy.js` para executar só o Vision.

### Quando as portas de desenvolvimento já estiverem ocupadas

Para reproduzir a execução isolada em 3300 no Linux, antes do roteiro Docker, crie um arquivo temporário com o conteúdo abaixo. Use o Compose com suporte a `!override` e `!reset`.

```sh
ports=$(mktemp)
cat > "$ports" <<'YAML'
services:
  frontend:
    ports: !override ["127.0.0.1:3300:3000"]
  backend:
    ports: !reset []
YAML
export COMPOSE_FILE="compose.yaml:compose.override.yaml:$ports"
export HERA_TEST=1 APP_ORIGIN=http://localhost:3300 SMTP_URL='' MAIL_FROM=''
export CYPRESS_BASE_URL="$APP_ORIGIN" HERA_TEST_PORT=3300
docker compose -p hera-test config --quiet
docker compose -p hera-test up -d --build --wait
curl -fsS "$APP_ORIGIN/api/health/db"
npm run verificar -- "$APP_ORIGIN"
```

Confira o marcador de teste. Execute o bloco de integração na mesma sessão. Use os comandos de Cypress, persistência e parada do roteiro padrão mantendo essas variáveis. Não redefina a origem para 3000. Use perfil de navegador separado para testes porque cookies de localhost podem ser compartilhados entre portas. Encerre a sessão ao terminar.

### Conferência com o PDF sintético

1. Em conta de teste vazia, abra **Exames → Escanear documento → Galeria ou arquivos** e escolha [laudo.pdf](../qa/fixtures/laudo.pdf). Há duas páginas, sete candidatos na primeira e dois na segunda. A glicose anterior de 3,90 não deve ser proposta.
2. Confira as duas datas, o laboratório e o texto. Deixe a cópia integral desmarcada. Selecione a glicose em mmol/L, altere 4,20 para 4,23, selecione também a medição em mg/dL e confira a ausência de gravação antes do aceite.
3. Adicione manualmente outra glicose com mesma data, valor e unidade. Confira o aviso. Remova a repetição ou corrija a data. Confirme e salve.
4. Em **Início**, alterne marcador, unidade e os cinco períodos. O histórico deve separar as unidades. Reabra o resultado, confira a leitura original e teste editar e excluir.
5. Em **Preparar consulta**, selecione apenas um resultado. Confira a prévia e o PDF. Marcar um laudo estruturado acrescenta a identificação do documento. Resultados continuam dependendo da seleção individual.
6. Repita com as quatro paletas e em 360, 390, 430, 768 e 1280 px. O Cypress verifica largura em navegador emulado. Câmera física, sombras, reflexos e acessibilidade com leitor de tela precisam de verificação em dispositivo real.

## QA do HERA Care

1. Use Node 24 e as verificações sem banco. `npm test` inclui os casos do motor e dos provedores. Mantenha o SMTP vazio.
2. Em terminal dedicado, execute o bloco [da porta 3300](#quando-as-portas-de-desenvolvimento-já-estiverem-ocupadas). Verifique `test: true` antes de qualquer gravação. Use o bloco de integração do Docker apontando para `hera_test` na mesma pilha, com as migrations da aplicação. Cypress e persistência usam o banco `hera` do volume **hera-test_pgdata**.
3. Execute `npm run test:e2e` com `CYPRESS_BASE_URL=http://localhost:3300` exportado. Para apenas a tela nova, use `npm run test:e2e -- --spec cypress/e2e/care.cy.js`. O teste verifica largura da página e cartões em 360, 390, 430, 768 e 1280 px para cada paleta. As capturas são amostras. O teste de seleção lê o PDF salvo.
4. Com as mesmas variáveis e `HERA_TEST_PORT=3300`, rode `npm run test:persistence`. O script reinicia e recria os serviços de testes, confere estado e média de dor antes e após novo login. Finalize com `docker compose -p hera-test stop`. Preserve os volumes.

### Conferência manual com dados sintéticos

- Em **Início → HERA Care → Ver análise completa**, abra uma conta vazia. Registre dois sintomas no mesmo dia, com dor 0 e 10, durações e impactos diferentes. Confira dois episódios, um dia e média 5. Abra as barras e os detalhes de cálculo.
- Teste as cinco janelas e um intervalo personalizado. Confira a comparação com um período vazio. Na fase Ciclo, registre três inícios dentro do filtro. Apenas dois intervalos ficam concluídos. Mude a fase e confira que o painel menstrual desaparece e as fases anteriores são preservadas.
- No Vision, confirme um mesmo marcador com uma unidade em duas datas e outra unidade em uma terceira. Confira as séries isoladas, a referência textual e os detalhes da leitura revisada.
- Em **Preparar minha consulta**, selecione um episódio, um exame e uma pergunta. Deixe notas privadas desmarcadas. Gere, edite e baixe o PDF. Confira seu texto. Altere a seleção e verifique que o rascunho anterior desapareceu.

O [controle de execução](../qa/docs/controle_de_execucao.md#hera-care), a [matriz](../qa/docs/matriz_rastreabilidade.md) e os [casos CT-CARE](../qa/docs/casos_de_teste_hera_care.md) distinguem automação, persistência e verificações manuais pendentes.

## QA do HERA AI

Use a [pilha isolada de 3300](#quando-as-portas-de-desenvolvimento-já-estiverem-ocupadas) com `CARE_LOCAL_AI=false`, SMTP vazio e o modelo fora do Compose. Confira `test: true` em 3300. Preserve a porta 3000 para desenvolvimento. Execute as verificações sem banco e o bloco de integração em `hera_test`. Consulte os [casos CT-AI](../qa/docs/casos_de_teste_hera_ai.md) e o [controle](../qa/docs/controle_de_execucao.md#hera-ai).

### Testes sem inferência

O Vitest injeta um provedor simulado ou usa um socket Unix temporário. O Cypress padrão intercepta respostas de IA nos testes de cancelamento e indisponibilidade. A especificação separada `offline` testa o backend sem adaptador, sem interceptação. Execute na mesma sessão de 3300.

```sh
npm test -- --reporter=verbose
npm run test:e2e
npm run test:e2e -- --config specPattern=cypress/real/offline.cy.js
npm run test:persistence
```

O Cypress substitui as capturas na execução seguinte. Copie as evidências sintéticas antes de mudar de suíte. Se uma captura travar, confira os erros de `cy.screenshot()` e repita em uma cópia temporária com dependências instaladas por `npm ci`, preservando `CYPRESS_BASE_URL`. A persistência usa o Compose na raiz do projeto.

### Testes com inferência local

Com o [Ollama instalado](HERA_AI.md#instalação-no-arch-linux) e o Qwen3 disponível, mantenha as variáveis do roteiro de 3300 e o arquivo temporário `$ports`. Para medir a partida a frio, confirme que `status` lista o modelo instalado, mas não carregado. Se estiver em uso, aguarde sua liberação. O benchmark mede o adaptador diretamente, enquanto consulta a saúde do backend de teste. O último cenário percorre a aplicação inteira, sem interceptações.

```sh
bash scripts/ollama-local.sh start
bash scripts/ollama-local.sh status
node --import tsx scripts/benchmark-ai.mjs > /tmp/hera-benchmark-local.json
bash scripts/ollama-local.sh status
export COMPOSE_FILE="compose.yaml:compose.override.yaml:compose.ai.yaml:$ports"
docker compose -p hera-test up -d --wait
curl -fsS "$APP_ORIGIN/api/health/db"
npm run test:e2e -- --config specPattern=cypress/real/ollama.cy.js
docker compose -p hera-test stop
```

O cenário real exige origem Ollama nas três modalidades, confere fatos, edita e lê o PDF. A revisão da conta deve permanecer inalterada. Em caso de erro, pare apenas o projeto de teste e mantenha os volumes. Encerre a sessão de teste para descartar suas variáveis.

## QA do HERA SUS

Consulte o [plano](../qa/docs/plano_de_testes.md), os [casos CT-SUS](../qa/docs/casos_de_teste_hera_sus.md) e o [controle](../qa/docs/controle_de_execucao.md#hera-sus). Use as verificações sem banco, a [pilha isolada em 3300](#quando-as-portas-de-desenvolvimento-já-estiverem-ocupadas) e a integração com `hera_test`. Aplique a migration 007 primeiro na pilha isolada. Confirme `test: true` e SMTP vazio. Não use 3000 para testes de escrita.

```sh
npm test -- --reporter=verbose
npm run verificar -- "$APP_ORIGIN"
npm run test:persistence
npm run test:e2e
```

Use `npm run test:e2e -- --spec cypress/e2e/sus.cy.js` para isolar o SUS. O catálogo dos testes é sintético. O Cypress intercepta o GPS e as consultas de unidades. As integrações injetam um catálogo de teste. O teste de persistência também confere jornada, etapa, histórico, checklist e identificadores na sessão original e após novo login. Para a regressão da IA, copie as evidências do SUS antes de rodar os [cenários separados offline e Ollama](#qa-do-hera-ai). Pare a pilha com `docker compose -p hera-test stop` preservando os volumes.

A validação de dados reais é separada e não cria contas. Execute `node --import tsx scripts/check-cnes.mjs` com o catálogo oficial. Para atualizá-lo, siga a [rotina de importação](HERA_SUS.md#atualização-e-recursos). Confira os links do Ministério pela resposta HTTP e pelo conteúdo das páginas.

### Roteiro manual na pilha de teste

1. Em **SUS → Encontrar unidade**, selecione SP e Sorocaba, filtre por UBS e bairro e abra a visualização de pontos. Negue o GPS. Teste coordenadas sintéticas, marque uma favorita, reabra e desmarque. Confira o destino do link externo sem abrir a rota com dados pessoais.
2. Adicione um acompanhamento rápido. Use-o como início de uma jornada e confira que o original continua na tela. Crie uma segunda jornada. Vincule um episódio e um resultado sintético do Vision, edite a lista e salve.
3. Registre um pedido de consulta e vá a **Minha espera**. Confira o número de dias. Agende e depois registre a realização. Em **Após a consulta**, anote as informações de teste e crie um retorno vinculado. Confira histórico e lembrete.
4. Revise a seleção no Passaporte. Inclua frequência, alergias e uma pergunta, edite e baixe o PDF. Sem rede, abra o arquivo no leitor local e confira que as notas desmarcadas não aparecem. Descarte a cópia. Repita pela IA com consentimento e com a IA desligada.
5. Finalize, arquive e reabra uma jornada. Confira a outra conta e o painel de espera. Navegue pelos oito programas oficiais. Repita com teclado, leitor de tela e redução de movimento em aparelho físico.

## Etapa 07

Use as verificações sem banco no início deste roteiro. A suíte de unidade inclui o motor. A pilha de testes possui um arquivo de portas versionado. Use um terminal dedicado na raiz e não reutilize essas variáveis no desenvolvimento.

```sh
export COMPOSE_FILE=compose.yaml:compose.override.yaml:compose.insights-test.yaml:compose.demo.yaml
export HERA_TEST=1 APP_ORIGIN=http://localhost:3300 SMTP_URL='' MAIL_FROM='' CARE_LOCAL_AI=false
export CYPRESS_BASE_URL="$APP_ORIGIN" HERA_TEST_PORT=3300 NO_COLOR=1
docker compose -p hera-test up -d --build --wait
curl -fsS "$APP_ORIGIN/api/health/db"
```

Confirme test verdadeiro, use o bloco de criação única de hera_test se necessário e execute o bloco de integração Docker deste documento no mesmo terminal. O Vitest inclui as permissões, a retirada de consentimento e a medição de consultas privadas em hera_test. Para o Cypress use o banco de navegador da pilha isolada. Guarde as capturas desejadas antes da próxima chamada ao Cypress.

```sh
npm run verificar -- "$APP_ORIGIN"
npm run test:e2e
node scripts/benchmark-insights.mjs --http
npm run test:persistence
npm run test:e2e -- --config specPattern=cypress/real/offline.cy.js
```

Para completar a regressão histórica com o modelo local instalado, rode o bloco seguinte. O observatório dispensa esse adaptador. Ao concluir, pare somente a pilha de testes e preserve os volumes.

```sh
bash scripts/ollama-local.sh start
export COMPOSE_FILE="${COMPOSE_FILE}:compose.ai.yaml"
docker compose -p hera-test up -d --no-deps --wait backend
npm run test:e2e -- --config specPattern=cypress/real/ollama.cy.js
docker compose -p hera-test stop
```

### Validação para a apresentação

1. Na [demonstração local](http://localhost:3000/#demo), confirme a faixa sintética, alterne o mês e abra o mapa. Selecione SP pelo teclado, consulte Sorocaba, mude para CNES e volte ao Brasil.
2. Compare saúde, acesso, esperas, barreiras e dignidade. Expanda uma barra e confira a base. Selecione janeiro de 2001 e confirme que ausência não vira zero.
3. Volte ao mês atual. Em Relatórios, teste CSV, PDF e PNG e confira origem, referência, região e identificação sintética.
4. Para gravar respostas, use somente a pilha isolada em 3300 com conta sintética. Abra Perfil, verifique os sete controles desligados e autorize apenas barreiras. Em SUS, registre uma etapa e duas dificuldades, edite em Minha espera, exclua e recarregue. Responda uma pergunta de dignidade e revogue no perfil. Verifique o histórico.
5. Confira navegação com teclado, foco, estados vazios e larguras de 360 e 390 px. Use perfis separados do navegador para as duas pilhas. O [catálogo de QA](../qa/docs/casos_de_teste_hera_insights.md) identifica a cobertura e as limitações.

## Etapa 10

### Abrir a demonstração no notebook

Execute `npm run lab:support` na raiz com Docker local. O projeto Compose `hera-support-lab` usa [localhost na porta 3300](http://localhost:3300), banco e volume próprios e apenas a interface publicada em loopback. As senhas aleatórias ficam em `.env.support-lab` com modo 0600, fora do Git e da imagem. Preserve esse arquivo para reabrir o mesmo volume. A primeira compilação pode precisar de internet. O comando verifica o marcador de QA e a rota de simulação. Use perfis de navegador exclusivos, pois cookies de localhost podem ser compartilhados entre portas. Cadastre as contas fictícias na própria apresentação. Para parar, use `npm run lab:support -- stop`. Não remova o volume.

Para repetir só a automação do navegador com o laboratório aberto, use `HERA_TEST=1 npm run test:support` após instalar o Chromium do Playwright. O roteiro completo de integração abaixo usa outro ambiente. Pare o laboratório antes de reutilizar a porta 3300. Não execute scripts de reinício da suíte no banco da apresentação.

### Suíte completa em bancos de teste dedicados

Use Node 24 e PostgreSQL 17 exclusivos de QA. Nunca aponte os testes para a porta 3000 de desenvolvimento ou para o domínio publicado. Use dois bancos de teste, um para integração e outro para navegação, ambos com nomes terminados em `_test`. O marcador da API não confirma sozinho o endereço do banco. Confira o destino antes de migrar. Não use reset, remoção de volumes ou cópia das contas de desenvolvimento.

1. Após `npm ci`, `npm run setup` e `npm run build`, execute `npm test`, `npm run lint` e `npm run typecheck`. O teste de servidor precisa de permissão de loopback.
2. Em terminal dedicado, configure `DATABASE_URL` do primeiro banco sintético por meio local seguro. Use `HERA_TEST=1` e `NODE_ENV=test`. Aplique as migrations incrementais com `npm run migrate` e execute `npm run test:integration`. As suítes rodam em sequência. Não compartilhe as credenciais.
3. Em outro terminal configure o segundo banco e as variáveis abaixo. Aplique as migrations nele e inicie os servidores. Não reutilize uma conexão de desenvolvimento. O backend deve mostrar o marcador de teste em `http://localhost:3300/api/health/db`.

```sh
export HERA_TEST=1 NODE_ENV=development HERA_DEMO=1 HERA_TRAINING=1
export API_HOST=127.0.0.1 HOST=127.0.0.1 API_PORT=4300 PORT=3300
export APP_ORIGIN=http://localhost:3300 BACKEND_URL=http://127.0.0.1:4300
export SMTP_URL='' MAIL_FROM='' CARE_LOCAL_AI=false ALLOW_REMOTE_AI=false
npm run migrate
npm run dev
```

4. Em terminal de testes sem segredos, execute em sequência. O Playwright requer o Chromium correspondente ao lockfile. Instale-o se necessário com `npx playwright install --only-shell chromium`. As capturas e os relatórios gerados ficam fora do Git.

```sh
export HERA_TEST=1 HERA_TEST_PORT=3300 CYPRESS_BASE_URL=http://localhost:3300
npm run test:support
npm run test:e2e
npm run test:e2e -- --config specPattern=cypress/real/offline.cy.js
npm run test:persistence -- --local
```

Durante os 15 segundos indicados pelo último script, reinicie apenas o PostgreSQL dedicado aos testes. A verificação agora inclui o convite pendente depois do reinício e de novo login, sem recuperar o código. Para o teste real da IA siga a seção HERA AI com o mesmo destino de QA e o socket local. Não há dependência de IA na rede. O Playwright recusa API sem marcador, usa contas temporárias independentes, descarta só as que criou e grava capturas e tempos em `qa/evidencias/hera-support/`. Os tempos incluem o intervalo de polling. O plano detalhado está nos [casos de teste](../qa/docs/casos_de_teste_hera_support.md).

### Roteiro para a banca

1. Em navegadores independentes no ambiente isolado, crie contas fictícias de titular e acompanhante. Abra Apoio, escolha vínculo e marque emoção, necessidades, pedidos, tarefas, calendário, consultas, ajuda manual, alertas e glicose. Entregue o código sem projetá-lo. Aceite e confira a identidade na titular. Crie o check-in e observe a outra tela sem atualizar.
2. No SUS, abra uma jornada sintética e registre uma consulta. Marque transporte em Barreiras. Revise e envie o pedido sugerido. Mostre o aceite na outra tela e o retorno à titular. Compartilhe o compromisso separadamente e remarque a data. O aceite da antiga data perde efeito.
3. Na rede, convide a outra pessoa para o laboratório e aceite nas duas telas. Escolha glicose muito baixa. Mostre o aviso sintético de 48 mg/dL, simule contato, confirme assistência e confira o retorno. Simule outra medição e encerre cada evento manualmente. Nunca acione o discador.
4. Retire só glicose mantendo o escopo de alertas e simule outra leitura. Mostre o evento sem o valor. Revogue o vínculo, aguarde o próximo ciclo, confirme a limpeza inclusive após reabrir a tela. Encerre as sessões e não mostre dados identificáveis ou códigos nas gravações.

### Conferência manual em iPhone

Use Safari em um aparelho físico com instalação de QA isolada e acessível por origem segura controlada. O endereço localhost no telefone é o próprio aparelho. Não exponha o banco, não abra a VPS e não use o domínio publicado para testar. A segunda conta pode usar outro navegador independente.

- Conferir acesso, QR pela câmera e digitação alternativa, foco de formulários, teclado, zoom e rotação. Verificar menu inferior acima da área segura, textos longos e alvos de toque nas quatro cores.
- Testar VoiceOver, reduzir movimento, marcar avisos e tentar som apenas com consentimento. Não depender de vibração.
- Executar o roteiro da banca. Bloquear e desbloquear, testar perda de conexão, trocar de titular e conferir a revogação. Não inferir entrega quando a aba estiver fechada. Confirmar que o simulador não oferece discador e não realizar chamadas reais.

Testes em Chromium com viewport ajustada não substituem essa conferência.
## Etapa 11

1. Use Node 24 e as dependências já instaladas. Para instalação limpa, siga o README. Antes de aplicar a migration 010 em banco existente, valide backup privado. Execute `npm run build`, `npm run lint`, `npm run typecheck` e `npm test`.
2. Para as integrações use uma DATABASE_URL de PostgreSQL isolado com sufixo `_test`, HERA_TEST=1, NODE_ENV=test e SMTP desabilitado, conforme a seção inicial. Execute `npm run migrate` e `npm run test:integration`. Jamais aponte esse comando para as pilhas de desenvolvimento ou apresentação.
3. `npm run lab:bloom` prepara um Compose local com banco e .env.bloom-lab privados. Para reusar imagens já atualizadas, use `HERA_REUSE_LOCAL=1 npm run lab:bloom`. Em [3400](http://localhost:3400/api/health/db) exija ok e test iguais a true. O endereço para o navegador é localhost, não uma origem externa. Use contas fictícias. A aceleração exige HERA_TEST=1, HERA_BLOOM_DEMO=1, APP_ORIGIN=http://localhost:3400 e ambiente fora de produção.
4. Com Chromium do Playwright instalado, execute `HERA_TEST=1 npm run test:bloom`. Se necessário defina PLAYWRIGHT_BROWSERS_PATH para o cache do navegador. O teste cria contas sintéticas e salva capturas e medições em `qa/evidencias/hera-bloom/`. Execute separadamente de Playwright, com CYPRESS_BASE_URL=http://localhost:3400 e HERA_TEST_PORT=3400. Não desative o limitador. O teste real de Ollama exige outra pilha de teste com o socket local, como na seção de IA.
5. Para persistência, use `HERA_TEST=1 HERA_TEST_PORT=3400 npm run test:persistence -- --local`. Ao aviso, reinicie apenas o PostgreSQL de hera-bloom-lab no segundo terminal. Para repetir a recriação use o mesmo projeto, arquivos Compose, secrets e variáveis do script bloom-lab.mjs, com `up -d --force-recreate --no-build --wait`. Confira os dois retornos da posição 2×4 e das demais áreas. Não remova volumes.
6. Para encerrar somente a demonstração use `npm run lab:bloom -- stop`. Veja os [70 casos](../qa/docs/casos_de_teste_hera_bloom.md) e o [roteiro](HERA_BLOOM.md).

### Conferência manual no iPhone

Use uma instalação de teste isolada acessível ao dispositivo por origem segura. O loopback do telefone aponta para ele próprio. Não use a VPS para testar escrita. Com Safari, confira 360 ou 390 px equivalentes, safe areas, orientação horizontal, rolagem, toque, arraste, zoom e seleção em lista. Ative VoiceOver, aumento de texto e Reduzir Movimento. Valide a revisão de uma foto fictícia e o cancelamento da câmera. Confira os dois PNGs, omita todas as opções pessoais e cancele a folha de compartilhamento sem enviar. Teste login em outro navegador, cancelamento e meta por unidade.

## Etapa 12 · Dispositivos

Execute localmente com Node 24 e dependências do projeto. Use somente contas sintéticas. Execute as suítes de navegador em sequência para respeitar o limite por IP. Não aponte integrações para desenvolvimento nem para produção.

1. `npm run build`, `npm run lint`, `npm run typecheck` e `npm test`. O script device.test.mjs cobre parser, limites e arquivos.
2. Prepare PostgreSQL exclusivo com nome terminado em _test, DATABASE_URL local de teste e HERA_TEST=1. Execute `npm run migrate` nesse banco e `npm run test:integration`. O teste recusa bancos sem sufixo.
3. `npm run lab:devices` em 3500. Com HERA_TEST=1, rode `npm run test:devices` e `npm run test:support -- --devices`. Requer Chromium Playwright instalado. Os roteiros gravam evidências sintéticas em qa/evidencias/hera-devices.
4. Cypress com CYPRESS_BASE_URL=http://localhost:3500, HERA_TEST_PORT=3500 e HERA_TEST=1. Rode `npm run test:e2e` e o caso separado `npm run test:e2e -- --config specPattern=cypress/real/offline.cy.js`. Para o caso real ollama.cy.js utilize a pilha isolada com o socket local descrita na seção de IA. O módulo Devices independe desse serviço.
5. `HERA_TEST=1 HERA_TEST_PORT=3500 npm run test:persistence -- --local` aguarda reinício externo controlado. Recrie somente o laboratório com o mesmo Compose e o mesmo volume. Verifique sucesso após novo login.

Roteiros de banca no [guia](HERA_DEVICES.md). Casos e validações físicas em [QA](../qa/docs/casos_de_teste_hera_devices.md).

## Etapa 13

Use Node 24 e PostgreSQL 17 isolado. Aplique as 12 migrations somente ao banco de teste. O cenário Playwright abaixo exige `HERA_TEST=1` e verifica o marcador do backend antes de criar as contas fictícias.

```sh
npm run build
npm test
npm run lint
npm run typecheck
npm run test:integration
HERA_TEST=1 HERA_QA_ORIGIN=http://localhost:3515 node scripts/experience-e2e.mjs
npm run verificar -- http://localhost:3515
```

No navegador, valide login e cadastro, modos Completo e Essencial, atalhos, histórico emocional, pontos e lista do mapa corporal, mudança de fase, medições, OCR, SUS, Bloom, privacidade da rede e painel sintético. Ative `HERA_DEMO=1` no backend de teste para o cenário do Insights. O Playwright testa as rotas em quatro larguras, a barra da Etapa 12 e os acessos de apoio e perfil, o carregamento de sessão e de rota, os dez gestos de Feelings e a navegação do Insights a 721 px. Para repetir a análise de acessibilidade, aponte a variável opcional `HERA_AXE_PATH` para um arquivo local `axe.min.js`.

A verificação de persistência do roteiro inicial relê também localização e frequência do sintoma e o histórico emocional após reiniciar o PostgreSQL de teste. Para Safari, VoiceOver, câmera e instalação, siga [Acessibilidade](ACESSIBILIDADE.md) e [PWA](PWA.md) em iPhone físico com ambiente de teste e origem segura.

## Etapa 13 revisada

Use o preview sintético em 3515 com `test: true`. Para repetir o Playwright e gravar capturas em outro diretório, defina `HERA_QA_EVIDENCE`. A automação da revisão inclui oito larguras, 24 combinações das paletas, histórico do navegador, interrupção de espera, atalhos, recuperação de senha, fechamento do menu e seleção pelo toque e teclado.

```sh
HERA_TEST=1 HERA_QA_EVIDENCE=qa/evidencias/hera-experience-revisao/reteste node scripts/experience-e2e.mjs
HERA_TEST=1 HERA_QA_VIDEO=1 node scripts/experience-evidence.mjs depois
```

Use `HERA_AXE_PATH` para aplicar a auditoria automatizada com axe-core local. Para usar WebKit, instale o navegador e as bibliotecas de sistema adequadas e execute com `HERA_QA_WEBKIT=1`. Consulte o [roteiro do iPhone](ACESSIBILIDADE.md#validação-em-safari-no-iphone).

## Etapa 14

As contas fictícias usam a tela normal de login. Aponte `DATABASE_URL` para o PostgreSQL local isolado `hera_experience_test`, defina `HERA_TEST=1` e execute `npm run migrate` e `npm run seed:demo`. Com o servidor de QA em `http://127.0.0.1:3520`, execute `node scripts/final-experience-e2e.mjs`. A carga acrescenta os registros de demonstração às duas contas existentes na primeira execução, preservando os dados já salvos.

Execute os casos com dados fictícios:

| Caso | Cenário | Resultado esperado |
| --- | --- | --- |
| CT-DEMO-001 | Entrar como Emily e Matheus pelo login normal | Emily tem registros fictícios persistidos e Matheus vê o conteúdo autorizado pela Rede de Apoio |
| CT-FASE-001 | Abrir gestação, salvar caderneta e plano, baixar PDF, conferir pós-parto e climatério | O novo registro aparece e o plano é exportado em PDF A4 |
| CT-FASE-014 | Gravar preferências de fase, medicamentos legados e retirada, sair e entrar | A titular recupera os próprios dados; a outra conta continua vazia |
| CT-BLOOM-014 | Abrir o Canvas e alternar a consulta de Curitiba para Sorocaba | O jardim continua funcional e o município antigo sai dos resultados |
| CT-LAYOUT-014 | Percorrer 320, 390, 430, 768 e 1280 px e verificar as seis paletas | Sem overflow na Home e contraste mínimo de 4,5 nos pares de tokens testados |
| CT-MED-014 | Cadastrar, registrar retirada e recarregar | O histórico reaparece no PostgreSQL |
| CT-REDE-014 | Escolher vínculo, aplicar modelo, revisar e gerar convite | QR e link disponíveis, com exames e medicamentos desmarcados |

```sh
HERA_TEST_ORIGIN=http://127.0.0.1:3520 node scripts/final-experience-e2e.mjs
HERA_TEST_ORIGIN=http://127.0.0.1:3520 node scripts/final-private-e2e.mjs
```

O segundo script confirma `/api/health/db` antes de registrar a conta sintética. Para salvar capturas do primeiro, configure `HERA14_EVIDENCE=qa/evidencias/hera-etapa-14`.

## Regressão de OCR no navegador

O roteiro abaixo exige o marcador `test: true` em um ambiente isolado. Ele gera cinco JPEGs individuais, carrega os arquivos pelos seletores da interface e confere o texto e os campos propostos na revisão. A foto de glicose passa por rotação, recorte e releitura. O roteiro também confirma que as propostas permanecem sem gravação até a revisão.

```sh
HERA_OCR_ORIGIN=http://127.0.0.1:3629 node scripts/ocr-images-e2e.mjs
```

| Imagem sintética | Resultado conferido na revisão |
| --- | --- |
| Pressão | 120/80 mmHg, pulso 72 bpm |
| Glicose no aparelho | 98 mg/dL |
| Temperatura | 36,7 °C |
| Oxímetro | SpO₂ 98%, pulso 74 bpm apresentado separadamente |
| Laudo | Glicose 92 mg/dL, colesterol total 178 mg/dL e hemoglobina 13,4 g/dL |

Para executar as verificações de interface do redesign em uma origem de teste, configure `HERA_QA_ORIGIN` e rode `node scripts/premium-e2e.mjs` e `node scripts/design-polish-e2e.mjs`. Para guardar capturas localmente, configure `HERA_QA_EVIDENCE` sob `qa/evidencias/`.

Consulte o [plano de testes](../qa/docs/plano_de_testes.md), a [matriz de rastreabilidade](../qa/docs/matriz_rastreabilidade.md) e o [histórico de QA](../qa/docs/controle_de_execucao.md).

### Prazo informativo na Jornada SUS

No banco isolado, crie uma jornada, registre um exame sintético antigo e marque a opção de solicitação fundamentada. Confira o aviso na etapa e em **Minha espera**. Ao desmarcar a opção ou concluir a etapa, o aviso deve desaparecer. Na etapa de primeiro tratamento, confira que o cálculo parte do laudo informado. Exercite o editor em 360 e 390 px, com modo Essencial e fonte ampliada. A suíte `cypress/e2e/sus.cy.js` cobre o fluxo do exame, enquanto os testes do backend cobrem limites de data e isolamento entre contas.

### Relato para a Ouvidoria

No Cypress da Jornada SUS, registre um exame e uma barreira sintética. Confira o texto editável, os canais oficiais e a cópia com e sem a observação privada marcada. Valide o diálogo com fonte ampliada em 360 e 390 px.

### Lembrete por arquivo de calendário

`npm test` confere data civil, fuso `America/Sao_Paulo`, escape, CRLF e limite de 75 octetos por linha. O Cypress da Jornada SUS confere que o evento é genérico por padrão e que a unidade só entra por escolha.

**Pendência manual:** abrir o arquivo `.ics` no Safari de um iPhone, com e sem horário, e conferir data, alarme e título no Calendário. Ainda não verificado.
