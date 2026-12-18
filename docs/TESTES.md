# Validação local da HERA

Use Node.js 24, PostgreSQL 17 e apenas dados sintéticos. Deixe SMTP sem configuração. Separe o banco de testes dos dados de desenvolvimento e mantenha as portas 3000 e 4000 livres antes de iniciar a pilha. Os downloads e as capturas do Cypress ficam em diretórios ignorados pelo Git.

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
- O Cypress usa Electron. O cenário principal gera a imagem no navegador e lê o PDF salvo. O segundo alterna entre titular e acompanhante. Ambos excluem as contas ao final do fluxo. Após interrupção, pode haver dados sintéticos remanescentes no banco de teste.
- O Cypress e o teste de persistência conferem `test: true` em `/api/health/db` antes de criar contas. Esse marcador depende de `HERA_TEST=1` no backend fora de produção. Confira também se a API aponta para o banco isolado.
- Para o teste local de persistência, reinicie **somente o PostgreSQL de teste** durante a espera de 15 segundos indicada no terminal. Em uma instalação com `pg_ctl`, use `pg_ctl -D "$PGDATA_TESTE" restart -m fast` com a pasta do cluster isolado. Confirme a troca de processo no log do PostgreSQL. Sem o reinício, a execução só confirma a releitura dos dados e a sessão.
- Encerre o servidor com Ctrl+C e feche os terminais de teste.

## Validação em Docker

Use um terminal dedicado na raiz do projeto. O projeto `hera-test` mantém seu próprio volume `hera-test_pgdata`. Se a pilha de desenvolvimento estiver ativa, pare-a com `docker compose -p hera stop` para liberar as portas locais. A porta do PostgreSQL permanece interna.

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

Sem `--local`, o teste reinicia e recria os serviços de `hera-test`, preserva o volume e confirma o resultado salvo na sessão original e após novo login. Mesmo se um teste falhar, pare a pilha antes de voltar ao desenvolvimento. Preserve os volumes e feche o terminal de teste para não reutilizar `HERA_TEST=1`.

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
