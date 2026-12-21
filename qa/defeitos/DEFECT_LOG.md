# Defeitos observados

## BUG-HERA-001 · O domínio solicitado não resolve na sonda de QA

Produção · Acesso externo de leitura · 9ba1acedfce3 · S2 · P0 · CONFIRMED

Pré-condição. Resolvedor do ambiente de QA e acesso HTTPS.

Reprodução. Resolver herasaude.tech e solicitar /healthz por HTTPS.

Esperado. Domínio resolve e endpoint responde HTTP 200.

Obtido. curl retornou código 6 e não houve resposta HTTP.

Frequência. 1 de 1 sonda da rodada atual.

Impacto. Impede validar e acessar a release pelo endereço solicitado; não caracteriza o estado de outros domínios.

Sugestão. Confirmar o hostname autorizado e validar DNS e certificado em uma janela de operação apropriada.

RNF-DISP-002 · CT-PROD · Evidência `baseline/producao/health.log`

## BUG-HERA-002 · A segunda aba mantém o rótulo Ciclo ao selecionar outra fase

Perfil · Cypress Electron em QA local · 9ba1acedfce3 · S3 · P2 · CONFIRMED

Pré-condição. Titular sintética com configurações acessíveis.

Reprodução. Em Configurações, selecionar Gestação, Pós-parto ou Menopausa e observar a segunda aba.

Esperado. A segunda aba apresenta a fase atual conforme HERA_EXPERIENCE.md.

Obtido. A barra mantém Ciclo; o código da navegação usa o rótulo fixo. A jornada da fase foi avaliada em caso distinto.

Frequência. 3 de 3 fases distintas na tentativa com oráculo de rótulo.

Impacto. O rótulo pode induzir a titular a procurar a jornada em outro local.

Sugestão. Alinhar o texto da barra à fase ativa ou revisar o requisito de navegação e a documentação com o produto.

RF-PERFIL-002 · CT-FASE-NAV · Evidência `baseline/navegador/phases-retest.log`
