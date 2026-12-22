# Defeitos observados

## BUG-HERA-001 · O domínio solicitado não resolve na sonda de QA

Produção · Acesso externo de leitura · 3c326926f8f0 · S2 · P0 · CLOSED

Pré-condição. Resolvedor do ambiente de QA e acesso HTTPS.

Reprodução. Resolver herasaude.tech e solicitar /healthz por HTTPS.

Esperado. Domínio resolve e endpoint responde HTTP 200.

Obtido. Na rodada 9ba1ace, curl retornou código 6. O endereço oficial passou a ser herasaude.duckdns.org, que respondeu HTTP 200 nesta rodada. O hostname herasaude.tech continua sem resposta e não é usado.

Frequência. 1 de 1 sonda da rodada atual.

Impacto. Impede validar e acessar a release pelo endereço solicitado; não caracteriza o estado de outros domínios.

Sugestão. Confirmar o hostname autorizado e validar DNS e certificado em uma janela de operação apropriada.

RNF-DISP-002 · CT-PROD · Evidência `rodada-2/producao/smoke.log`

## BUG-HERA-002 · A segunda aba mantém o rótulo Ciclo ao selecionar outra fase

Perfil · Cypress Electron em QA local · 3c326926f8f0 · S3 · P2 · CLOSED

Pré-condição. Titular sintética com configurações acessíveis.

Reprodução. Em Configurações, selecionar Gestação, Pós-parto ou Menopausa e observar a segunda aba.

Esperado. A segunda aba apresenta a fase atual conforme HERA_EXPERIENCE.md.

Obtido. Na rodada 9ba1ace, a barra mantinha Ciclo. No reteste, as três fases apareceram na segunda aba.

Frequência. 3 de 3 fases distintas na tentativa com oráculo de rótulo.

Impacto. O rótulo pode induzir a titular a procurar a jornada em outro local.

Sugestão. Alinhar o texto da barra à fase ativa ou revisar o requisito de navegação e a documentação com o produto.

RF-PERFIL-002 · CT-FASE-NAV · Evidência `rodada-2/navegador/phases-13111f7459e89babac9269d2ae127032.xml`

## BUG-HERA-003 · Advisory alto em dependência transitiva da CLI do Prisma

Segurança · npm audit local · 3c326926f8f0 · S4 · P2 · CONFIRMED

Pré-condição. Lockfile da versão avaliada.

Reprodução. Executar npm audit.

Esperado. Nenhum advisory alto ou crítico.

Obtido. mysql2 até 3.24.6, GHSA-f763-mv98-7rv9, trazido por prisma. O npm conta os dois pacotes.

Frequência. 1 de 1 execução.

Impacto. Baixa exposição estimada. A falha exige um servidor MySQL e a HERA usa PostgreSQL pelo driver pg.

Sugestão. Atualizar o Prisma quando houver versão corrigida ou fixar uma versão corrigida de mysql2, com nova regressão. Evitar npm audit fix --force, que propõe voltar à versão 6.

RNF-SEG-002 · CT-SEG-REVIEW · Evidência `rodada-2/automacao/npm-audit.json`
