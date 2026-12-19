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

Compare a interface com as [referências](referencias/) em 360 e 390 px. Os conteúdos da conta variam conforme os registros. Verifique também a navegação por teclado, o foco nos diálogos e a legibilidade dos botões.

| Fluxo | Resultado esperado |
| --- | --- |
| Cadastro e perfil | A conta começa vazia. O consentimento para gestão começa desmarcado. Confira Bordô, Azul, Rosa e Original, edite apelido e cidade, saia e entre de novo. |
| Diário e ciclo | Registre e edite um sintoma, altere o período do resumo e registre o primeiro dia de fluxo. Confira o círculo do ciclo e as anotações privadas ao mudar de fase. |
| Exames e OCR | Use uma imagem sintética com “Especialidade: Ginecologia” e “Data: 10/12/2025”. Revise os campos. Teste salvar só o texto e, em outro documento, incluir a imagem. Exclua o documento e confira a linha do tempo. |
| Consulta e SUS | Registre um resultado com unidade. Marque e desmarque o documento. Compare a prévia e o PDF, incluindo os campos privados somente quando escolhidos. Adicione um acompanhamento e confira os lembretes. |
| Bloom e dispositivos | Campanha empresarial e contribuição cancelada não fazem a cerejeira avançar. Confira a animação com doações pessoais declaradas. Registre manualmente uma medição com unidade, horário e origem. |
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
