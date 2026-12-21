# Deploy de redesign-v2 na HostGator

## 21/12/2026 · Preparação de e3cafcf

- A árvore de trabalho estava limpa em `redesign-v2`, no commit esperado `e3cafcf`. A VPS confirmou a chave de host registrada por SSH na porta 22022. A release ativa era `b4d2a75-09.2`, com serviços saudáveis e oito migrations cujos checksums coincidiram com os arquivos versionados. O domínio tinha registro A apontando para a VPS e nenhum AAAA.
- Node 24.19.0. Passaram `npm ci`, `npm run setup`, build, lint, typecheck e `npm test`. O PostgreSQL 17 isolado aplicou 12 migrations e passou 102 testes de integração. O roteiro de persistência passou após reiniciar o PostgreSQL de teste e autenticar novamente. O Playwright confirmou login sintético, compartilhamento e fluxo de navegação a 360 e 390 px.
- O script versionado montou o pacote `linux/amd64`. SHA-256 verificado localmente. Os IDs de imagem de PostgreSQL e Caddy já correspondiam aos da produção. O verificador de demonstração conferiu os agregados estáticos contra o motor original.
- Backup privado inicial em `/opt/hera/backups/20261221T123041Z-pre-e3cafcf`, com dump customizado, inventário, papéis e cópia protegida da configuração. Foram verificados SHA-256 e leitura integral do dump. Um ensaio separado restaurou um dump sintético com `pg_restore --exit-on-error --single-transaction` e confirmou os checksums do histórico.
- As migrations 009 a 012 são aditivas. O backend anterior executou `prisma migrate deploy` e respondeu ao health check no esquema de teste com as 12 migrations. A reversão usa o manifesto e as imagens anteriores, mantendo a base e os volumes. Se houver migration incompleta ou incompatibilidade de privacidade com pedidos legados, a entrada pública deve permanecer fechada até a correção.

## Publicação e validação

- O manifesto recebido na VPS foi verificado antes da importação, e os quatro IDs importados coincidiram com o pacote local. Com Caddy e backend parados para interromper escritas, o backup final foi gravado em `/opt/hera/backups/20261221T123604Z-final-pre-e3cafcf`. SHA-256, inventário, leitura integral do dump, configuração, papéis e histórico foram conferidos antes da migration.
- PostgreSQL, Fastify e frontend passaram as verificações internas. As 12 migrations concluídas coincidiram com os nomes e checksums locais. Após publicar pelo Caddy e validar externamente, `/opt/hera/current` apontou para `e3cafcf` às 09h37 (São Paulo). A reversão não foi necessária.
- HTTP redirecionou com 308. O HTTPS manteve o mesmo certificado, válido até 20/03/2027, e retornou 200 em `/`, `/healthz`, `/api/health`, `/api/health/db` e `/demo-index.json`. O Chromium exibiu o painel com agregados sintéticos e sem chamadas à API. A rota de demonstração da API retornou 404.
- A conferência de arquivos por SHA-256 passou, incluindo os recursos do OCR. Favicon ICO, SVG e PNG coincidiram com os arquivos locais. O manifesto e os ícones da PWA foram servidos com os tipos esperados e o Chromium carregou o manifesto sem erros. A instalação em aparelho físico ficou sem verificação.
- Em produção, o formulário de login abriu e a API devolveu 401 para credenciais inválidas e acesso sem sessão. Login bem-sucedido e releitura após reiniciar o banco foram verificados no ambiente isolado, sem criação ou alteração de contas de produção.
- A amostra final registrou 25,89 MiB no PostgreSQL, 104,5 MiB no Fastify, 34,77 MiB no frontend e 20,19 MiB no Caddy. A VPS tinha 1.288 MiB de RAM disponível, swap sem uso e zero reinícios nos quatro contêineres.
- Foram preservados os volumes do banco e do Caddy, as credenciais e o DNS. Nenhuma conta de produção foi excluída. Nenhum Ollama foi instalado. Nenhum commit ou push foi feito.

## Cadastro posterior das contas de demonstração

A pedido da usuária, foram cadastradas em produção as contas sintéticas vazias de Emily (titular) e Matheus (acompanhante), pelo fluxo público do aplicativo e com participação em indicadores desativada. O login HTTPS, o perfil e o estado vazio foram confirmados para ambas. As sessões usadas na conferência foram encerradas.

## Conteúdo de demonstração

Na VPS, foram gravadas preferências e metas de bem-estar das duas contas e três metas não clínicas no Bloom de Emily. As gravações foram conferidas pelo acesso autenticado. O histórico clínico sintético completo permaneceu no PostgreSQL isolado do notebook. A prévia local em `http://127.0.0.1:3529` passou no cenário Playwright de login, compartilhamento e jardim em 360 e 390 px.

## 21/12/2026 · Publicação da correção de OCR

- Às 10h04 de São Paulo, `/opt/hera/current` passou de `e3cafcf` para `e9d4e09`, commit `e9d4e09dffa1b8df35f24cb1907d3298b9018512` confirmado na branch remota `redesign-v2`. As imagens `linux/amd64` foram preparadas no notebook e publicadas com os scripts de `deploy/`. O manifesto foi verificado nas duas pontas.
- Backup privado em `/opt/hera/backups/20261221T130234Z-final-pre-e9d4e09` com escritas interrompidas. Inventário, leitura integral do dump e SHA-256 passaram. Um dump sintético separado foi restaurado em banco local isolado. As 12 migrations tiveram os mesmos checksums antes e depois. As imagens anteriores ficaram disponíveis para a reversão, que não foi necessária.
- Build, testes, lint, typecheck e 102 integrações passaram. HTTPS, redirecionamento, health checks, integridade dos arquivos servidos e certificado público foram conferidos. Em Chromium a 390 px na origem pública, passaram os cinco JPEGs sintéticos de pressão, glicose, temperatura, oximetria e laudo. A revisão estava desmarcada por padrão e a sessão de demonstração terminou sem gravar medições ou laudos. A captura por câmera física não foi ensaiada.
- Amostra final com 1.257 MiB de RAM disponível, 36 GiB livres em disco, swap sem uso e zero reinícios nos quatro contêineres. Banco, volumes, credenciais e HTTPS preservados. Nenhuma conta excluída. Nenhum commit ou push feito.
