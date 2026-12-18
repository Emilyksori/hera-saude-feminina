# Implementação full stack

Branch local `feature/fullstack-implementation`. Sem deploy, push ou commit. Referências visuais da versão anterior em [referencias](referencias/).

## Etapa 1 · Fundação

Fastify em TypeScript, proxy no servidor estático, Prisma e PostgreSQL. Migration inicial aplicada com PostgreSQL 17 local. Cadastro, sessões, segurança de conta e integração por API implementados. Compose separado em base, desenvolvimento e produção. Docker ausente no Arch Linux, validação dos contêineres pendente. Credenciais geradas localmente em arquivo ignorado.

## Etapa 2 · Dados principais

Onboarding, perfil, temas, ciclo, diário, acompanhamentos, medicamentos, resultados e documentos revisados usam a API. O painel usa o valor e a unidade da mesma entrada. Retirados o classificador clínico e os exemplos embutidos. OCR e PDF permanecem locais. Conflitos de revisão impedem que duas abas sobrescrevam o diário. Build TypeScript executado. Próxima verificação inclui autenticação e CRUD em banco isolado e o roteiro em navegador.

## Etapa 3 · Módulos adicionais

Convites por e-mail de conta existente com aceite dentro da aplicação, compartilhamento por prazo, revogação e respostas. Bloom usa declarações físicas por origem. Dispositivos e leituras são manuais. Insights restrito a gestão com filtros de mês e cidade e supressão. Interface de IA sem provedor configurado. Os primeiros dois testes de integração passaram em PostgreSQL local. A validação final e limites estão na etapa 4.

## Etapa 4 · Validação final e limites

Validação local em 18/12/2026 com Node 24.19.0, PostgreSQL 17.10 temporário e dados sintéticos. Consulte o [roteiro reproduzível](TESTES.md), o [contrato da API](API.md) e a [preparação da VPS](../deploy/VPS.md).

| Verificação | Resultado local |
| --- | --- |
| Dependências, setup e build | `npm ci` com cache local, `npm run setup` preservando o `.env`, `npm run build`, lint e typecheck passaram. O backend compilado também iniciou após a remoção das dependências de desenvolvimento em cópia temporária. |
| Servidor e unidades | 2 testes do servidor e 4 testes unitários passaram. `npm run verificar` confirmou os 14 arquivos verificados, incluindo o WASM local. |
| Banco | As 3 migrations foram aplicadas em banco vazio e uma segunda execução não encontrou pendências. Em outro banco, o teste de atualização do esquema inicial preservou sintomas, inícios de ciclo, resultados, acompanhamentos e visitas sintéticas. |
| Integrações | 9 testes passaram, incluindo isolamento, revisão concorrente, expiração, revogação, consentimento, supressão de pequenos grupos, redefinição com token sintético e anexos privados. |
| Navegador | 2 cenários Cypress passaram em Electron, com larguras de 360 e 390 px. Cobriram as quatro paletas, diário, ciclo, OCR com revisão, anexo opcional, unidade do resultado, seleção no PDF, SUS, Bloom, dispositivos e a jornada de duas contas na rede de apoio. |
| Persistência | `npm run test:persistence -- --local` passou com reinício efetivo do PostgreSQL de teste. A sessão e o resultado foram preservados. A leitura também funcionou após sair e entrar novamente. |

A cidade opcional pode ser corrigida no perfil. O OpenAPI identifica o parâmetro do anexo e os meses válidos. Os testes de integração verificam o sufixo `_test` do banco. Cypress e persistência conferem o modo de teste da API antes de criar contas. A recriação de serviços pelo teste de persistência usa o projeto Compose separado `hera-test`.

### Próxima pendência

Validar a composição e o ciclo de vida dos contêineres em uma máquina com Docker Compose, conforme [Validação pendente em Docker](TESTES.md#validação-pendente-em-docker). Aqui foram conferidos o YAML, os caminhos montados, as redes e as portas declaradas. Docker e Podman estão ausentes. O build local não cobre o ambiente das imagens, o processo de inicialização do volume ou o Caddy.

### Limites da evidência

- O driver `pg` emitiu aviso de depreciação para consultas concorrentes no mesmo cliente durante transações do adaptador Prisma. Conferir compatibilidade antes de atualizar para pg 9.
- Os testes de largura usaram navegador emulado. A conferência visual em celulares físicos, a câmera real e a entrega de e-mail via SMTP continuam sem validação.
- O OCR usa o modelo local em inglês. A confirmação da usuária é necessária. A HERA segue sem integração oficial com o SUS, diagnóstico, triagem, sincronização automática de dispositivos, confirmação de doações ou provedor de IA ativo.
- A VPS, o DNS e a publicação permanecem fora desta etapa. Nenhum volume foi removido.
