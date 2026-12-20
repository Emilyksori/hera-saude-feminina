# Implementação full stack

Branch local `feature/fullstack-implementation`. Sem deploy, push ou commit. Referências visuais da versão anterior em [referencias](referencias/).

## Etapa 1 · Fundação

Fastify em TypeScript, proxy no servidor estático, Prisma e PostgreSQL. Migration inicial aplicada com PostgreSQL 17 local. Cadastro, sessões, segurança de conta e integração por API implementados. Compose separado em base, desenvolvimento e produção. Credenciais geradas localmente em arquivo ignorado.

## Etapa 2 · Dados principais

Onboarding, perfil, temas, ciclo, diário, acompanhamentos, medicamentos, resultados e documentos revisados usam a API. O painel usa o valor e a unidade da mesma entrada. Retirados o classificador clínico e os exemplos embutidos. OCR e PDF permanecem locais. Conflitos de revisão impedem que duas abas sobrescrevam o diário. Build TypeScript executado. As verificações de autenticação, edição e exclusão em banco isolado estão registradas abaixo.

## Etapa 3 · Módulos adicionais

Convites por e-mail de conta existente com aceite dentro da aplicação, compartilhamento por prazo, revogação e respostas. Bloom usa declarações físicas por origem. Dispositivos e leituras são manuais. Insights restrito a gestão com filtros de mês e cidade e supressão. Interface de IA sem provedor configurado. Os primeiros dois testes de integração passaram em PostgreSQL local. A validação final e limites estão na etapa 4.

## Etapa 4 · Validação anterior ao Vision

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

### Validação em Docker

Após reiniciar o Arch Linux, a pilha `hera-test` passou pelo [roteiro de Docker](TESTES.md#validação-em-docker) com PostgreSQL 17.12. As três migrations, as nove integrações, os dois cenários Cypress e a persistência após recriação dos contêineres foram confirmados. A imagem final do backend e o Caddy também foram testados em uma rede local isolada. Consulte o [diagnóstico e os resultados](DOCKER-ARCH.md).

### Limites da evidência

- O driver `pg` emitiu aviso de depreciação para consultas concorrentes no mesmo cliente durante transações do adaptador Prisma. Conferir compatibilidade antes de atualizar para pg 9.
- Os testes de largura usaram navegador emulado. A conferência visual em celulares físicos, a câmera real e a entrega de e-mail via SMTP continuam sem validação.
- O OCR do Vision usa modelos locais em português e inglês. A confirmação da usuária é necessária. A HERA segue sem integração oficial com o SUS, diagnóstico, triagem, sincronização automática de dispositivos, confirmação de doações ou provedor de IA ativo.
- A VPS, o DNS e a publicação permanecem fora desta etapa. Nenhum volume foi removido.

## Etapa 5 · HERA Vision

Em 18/12/2026, o [HERA Vision](HERA_VISION.md) passou a importar fotos e PDFs de várias páginas localmente. A tela permite revisar metadados e linhas, guardar a leitura inicial dos itens escolhidos, corrigir e excluir resultados e consultar sua evolução por marcador e unidade. O texto integral e a imagem têm controles próprios. O passaporte usa a seleção individual dos resultados.

As migrations incrementais `202612180004_vision` e `202612180005_vision_reading` acrescentam colunas opcionais em `Result`. O backend continua usando a transação de estado com controle de revisão e verificação dos vínculos na conta. As migrations anteriores foram preservadas. A primeira validação do Vision ocorreu somente na pilha de testes.

Na validação da etapa 5, a suíte totalizou 31 testes. Passaram build, lint, typecheck, 3 testes do servidor, 11 unitários, 10 integrações e 7 cenários Cypress. O teste adicional de persistência confirmou a sessão, o documento, o valor de leitura e sua correção após recriação dos serviços da pilha de teste e novo login. Foram conferidos 20 arquivos servidos. Consulte o [controle de QA](../qa/docs/controle_de_execucao.md) para as evidências e os limites. A infraestrutura e o Caddy permanecem conforme a etapa anterior.

## Etapa 6 · Consolidação local em 18/12/2026

O Vision está disponível no [ambiente de desenvolvimento](http://localhost:3000), com `HERA_TEST=0`. Após o backup do banco `hera` e a conferência dos checksums, `prisma migrate deploy` aplicou somente as migrations 004 e 005. Naquela etapa, as cinco migrations foram concluídas. O Prisma Client 7.10.1 foi regenerado localmente e na imagem de desenvolvimento. A consulta aos campos `documentId`, `origin`, `readValue` e `readUnit` funcionou no backend atualizado.

Somente o frontend e o backend foram reconstruídos e recriados. O PostgreSQL 17.12 manteve o contêiner e o volume originais. As comparações de contagens e conteúdo confirmaram a preservação dos registros. Os serviços de teste da porta 3300 foram parados, mantendo `hera-test_pgdata`. O [controle de execução](../qa/docs/controle_de_execucao.md) registra as verificações e as pendências para a futura homologação na VPS.

## Etapa 7 · HERA Care em 18/12/2026

A partir de `d5fba15`, a tela **Início → HERA Care → Ver análise completa** reúne análises do diário, ciclos na fase correspondente, evolução dos resultados do Vision e preparação de consulta no Passaporte. A titular escolhe itens e campos, gera o texto por regras e pode editá-lo antes do PDF. Não há provedor de IA registrado. A [documentação do Care](HERA_CARE.md) explica os recortes, as fórmulas, as fontes e os limites.

A migration incremental `202612180006_care_phase` adiciona uma coluna opcional ao episódio. Não atribui a fase atual ao passado. As demais informações já existiam. O Compose repassa as três configurações opcionais dos provedores ao backend.

Em uma cópia isolada, passaram build, lint, typecheck, 3 testes de servidor, 26 unitários, 12 de integração e 11 Cypress. A persistência foi verificada separadamente. Após a aprovação, o backup local foi conferido por SHA-256 e leitura com pg_restore. A aplicação de desenvolvimento recebeu apenas a migration 006. Os serviços de frontend e backend foram reconstruídos. O PostgreSQL permaneceu em execução. A contagem e o resumo SHA-256 do conteúdo anterior coincidiram para cada uma das 13 tabelas da aplicação. As seis migrations estão concluídas e a porta 3000 serve a versão verificada. O projeto de testes foi parado sem remover volumes. Consulte o [controle de QA](../qa/docs/controle_de_execucao.md#hera-care).

## HERA AI · Solicitação 05 em 19/12/2026

Continuação do Care a partir de `7bdad17`. O [HERA AI](HERA_AI.md) acrescenta geração local opcional no Ollama nativo com Qwen3 4B, prévia, consentimento por solicitação e revisão no Passaporte. A API isola a titular, calcula os fatos, valida a saída e fornece resumo por regras em caso de indisponibilidade. Não há alteração de esquema, integração externa ou armazenamento de conversas. O complemento de desenvolvimento é `compose.ai.yaml`.

A suíte passou de 52 para 72 testes aprovados, incluindo uma execução real das três modalidades e uma sem acesso ao modelo. Persistência e sete gerações do benchmark foram conferidas separadamente. A porta 3000 mantém frontend, backend e PostgreSQL saudáveis, com as seis migrations em dia. A pilha de 3300 foi parada, com ambos os volumes preservados. Veja o [controle e os limites da execução](../qa/docs/controle_de_execucao.md#hera-ai), a [API](API.md#hera-ai) e o [roteiro](TESTES.md#qa-do-hera-ai).

## Etapa 06 · HERA SUS

Em 19/12/2026, a revisão de `82e4183` identificou um único painel SUS com acompanhamentos rápidos, fontes estáticas e integração existente com o Passaporte. A [auditoria e a arquitetura](HERA_SUS.md) explicam o reaproveitamento da página, a escolha das fontes, os filtros de cobertura e a privacidade. O novo módulo mantém os scripts clássicos. O catálogo nacional fica na imagem do backend e usa leitura por município. O servidor não precisa de Python nem de Ollama para essas funções.

A migration [202612190007_sus](../backend/prisma/migrations/202612190007_sus/migration.sql) acrescenta identificadores aos resultados e tabelas de jornadas, etapas, alterações e favoritos. Os acompanhamentos rápidos permanecem na tabela original. O índice único de UUID em resultados permite manter vínculos ao reordená-los. A seleção é validada contra a conta na sessão e a revisão do diário. Veja os [limites de compatibilidade de clientes antigos](API.md#hera-sus).

Primeiro aplicamos a migration em `hera_test`. No desenvolvimento, geramos um `pg_dump -Fc` em diretório privado fora do repositório e verificamos SHA-256, inventário e leitura integral pelo pg_restore. Não houve restauração em outro banco. Recriamos apenas backend e frontend de desenvolvimento. O PostgreSQL ficou no mesmo container. Após a migration, comparamos contagens e hashes das linhas ordenadas das 13 tabelas anteriores excluindo a nova coluna. O banco ficou com sete migrations aplicadas e os dados conferiram.

Veja o [plano](../qa/docs/plano_de_testes.md), a [execução](../qa/docs/controle_de_execucao.md#hera-sus), os [casos CT-SUS](../qa/docs/casos_de_teste_hera_sus.md) e o [roteiro manual](TESTES.md#roteiro-manual-na-pilha-de-teste). A verificação de persistência com recriação do PostgreSQL ocorreu apenas na pilha de teste. Não houve publicação, mudança de DNS, envio ao Git remoto ou alteração da VPS.

## Etapa 07 · Insights e Barreiras

Integração direta na raiz sobre c2d77c4. O cadastro continua sem papéis privilegiados. A verificação de sessão restringe as rotas de gestão. As rotas da titular usam o verificador de propriedade do Care e a relação etapa → jornada → titular. A API antiga de atividade do diário mantém a autorização anterior. As novas rotas estão no Swagger.

A migration 008 acrescenta ao Consent as finalidades com lista inicial vazia, versão e código municipal. ConsentDecision guarda decisões imutáveis pela API. SusStep ganha data e resultado de encerramento. SusBarrier tem uma resposta por etapa e Dignity uma por titular e mês. Os índices cobrem data do pedido, data da resposta e competência. A migration transacional não remove colunas ou tabelas. Foi aplicada primeiro na pilha isolada e no banco hera_test.

No desenvolvimento, antes da 008 fizemos pg_dump em formato custom em pasta privada fora do projeto. SHA-256, inventário e leitura integral com pg_restore foram conferidos. Não houve restauração em outro banco. Após a migration, 17 tabelas tiveram contagem e resumo de linhas ordenadas idênticos, desconsiderando apenas colunas novas. O PostgreSQL permaneceu ativo. O backend e o frontend foram atualizados localmente e a demonstração opcional foi habilitada com a configuração da IA local preservada. [Estado verificado](../qa/evidencias/hera-insights/desenvolvimento.txt).

O [observatório](HERA_INSIGHTS.md) usa categorias fechadas, consulta por mês e autorização vigente. Seu motor comum e a [política de publicação](METODOLOGIA_INDICADORES.md) atendem mapa, painel e arquivos. A [experiência da titular](HERA_BARREIRAS.md) é voluntária. A demo fica em memória e não cria contas no banco.
## Etapa 11 · Bloom

A navegação principal mantém community.js. O módulo carrega a [ilha local](HERA_GARDEN.md) por importação dinâmica e separa o estado privado das coleções clínicas. A migration 010 cria Garden com JSONB indexado pela chave primária da titular, versão e data de atualização. A leitura inicial usa os registros legados sem apagá-los. O motor valida comandos no Fastify antes da escrita transacional. [Manual](HERA_BLOOM.md) · [Contrato](API.md#bloom) · [QA](TESTES.md#etapa-11).

O desenvolvimento e o Support locais receberam a migration após verificação dos backups. Nesta execução o cliente Prisma foi atualizado dentro dos containers de desenvolvimento para evitar reconstruções desnecessárias. Para recriar os containers use imagens recompiladas a partir do schema atual. A demonstração em 3400 tem volume e projeto próprios, sem dependência de IA. A versão pública não foi atualizada.

## Etapa 12 · evolução aditiva

O [módulo Devices](HERA_DEVICES.md) usa a migration 202612200011_devices sobre a 010. Acrescenta duas colunas à User e uma tabela DeviceReading com UUID, JSON, timestamps, remoção lógica, índices por conta, data, indicador e aparelho e unicidade por conta e impressão digital. Não há transformação de Journal nem alteração das dez migrations anteriores. A transação recusa edição cruzada. O processamento visual e a leitura em fluxo ficam no navegador. As origens são mantidas separadas.

Para implantação futura autorizada, verificar as migrations aplicadas, fazer pg_dump em formato custom, validar checksum, listagem e restauração isolada. Ensaiar a migration sobre cópia, comparar contagens e testar conta sem dados. Gerar cliente Prisma e imagens da mesma versão antes da troca. Usar prisma migrate deploy em janela controlada e confirmar GET autenticado, rejeição anônima, proxy e isolamento. Não levar fixtures, backups ou variáveis HERA_TEST, HERA_DEMO de laboratório, HERA_TRAINING ou HERA_DEVICES_LAB. Preservar a estratégia pública de Insights documentada em produção. Para reversão de aplicação, voltar às imagens anteriores e manter colunas e tabela aditivas. Não usar reset ou desfazer DDL com dados. Nenhuma publicação foi realizada nesta etapa.
