# Etapa 07 · Insights e Barreiras

**Concluída localmente em 19/12/2026.** A versão de trabalho fica neste repositório, branch `feature/fullstack-implementation`, base `c2d77c4`. As mudanças ainda não foram commitadas. Não restaurar o ZIP sobre a árvore atual. Ver [resultado final](#7g--regressão-desempenho-e-documentação).

## Auditoria

- O cadastro e o esquema estrito de perfil já recusam promoção. A API de gestão precisa impedir leitura de estado clínico, anexos e apoio mesmo quando o papel de uma conta mudou.
- A autorização original conta dias do diário por mês nas três cidades permitidas. Mantê-la isolada do observatório. Aproveitar autenticação, auditoria, fuso e a regra de dez titulares com arredondamento inferior de cinco.
- O SUS já tem etapas e vínculo com a jornada. Faltam encerramentos sem atendimento, respostas estruturadas e decisões independentes. O campo livre de especialidade não deve ser exibido diretamente.
- O mapa anterior é ilustrativo. O catálogo de 49.005 estabelecimentos já contém índice municipal e UF. O PDF local do Passaporte pode ser reutilizado.
- Próximas entregas em ordem de 7A a 7G. Não aplicar migration em desenvolvimento sem backup, nem publicar mudanças.

## 7A · Auditoria, banco e consentimentos

Implementados o bloqueio de rotas pessoais para gestão, estado mínimo, sete finalidades independentes, município por código, controle de versão e histórico de decisões. Migration incremental 008 gerada na cópia de trabalho. Nenhuma alteração aplicada ao banco de desenvolvimento nesta fase. Próximo passo em 7B é integrar respostas e encerramentos às etapas. Verificação automatizada e aplicação local ficam em 7G.

## 7B · Barreiras

Respostas opcionais por etapa com edição, exclusão lógica que limpa valores e controle de versão. Dignidade menstrual por mês. Cancelamentos e interrupções têm data própria e encerram o lembrete. Typecheck passou. Próximo passo em 7C é calcular indicadores protegidos e testar as coortes.

## Retomada em 7C · Motor de indicadores em andamento

A pasta temporária da sessão anterior desapareceu. Os arquivos de 7A, 7B e o rascunho do motor foram reconstruídos a partir do histórico. O ZIP local de recuperação contém somente os 15 arquivos daquele ponto. A validação parcial da recuperação teve 51 testes e foi substituída pela regressão de 7G.

## 7C · Motor e proteção de privacidade

Os 15 arquivos recuperados foram conferidos byte a byte e incorporados à raiz permanente. A cópia anterior e o ZIP são apenas históricos. A migration 008 passou em hera-test e hera_test. Em desenvolvimento houve pg_dump privado, conferência SHA-256, inventário e leitura integral com pg_restore antes de aplicar a 008. Todas as 17 tabelas anteriores mantiveram contagem e hash das colunas preexistentes. O PostgreSQL continuou em execução.

O motor usa uma consulta agrupada por titular, com categorias fechadas, autorização vigente, recortes mensais e territoriais, supressão complementar em cascata e limites para percentis. Corrigidas recorrência do mesmo sintoma em dias distintos e referência das esperas até hoje. Typecheck e 15 testes focados passaram. Faltam a validação PostgreSQL ponta a ponta e a regressão em 7G. Próximo passo em 7D é a interface de gestão e a malha do IBGE.

## 7D · Painel e mapa

Painel próprio de gestão com dez seções, filtros sincronizados, cartões, evolução, barras expansíveis e tabela paginada. Malha simplificada das 27 UFs em 38.369 bytes, carregada sob demanda. Índice municipal derivado do próprio CNES. Corrigido conflito entre as funções de contribuição do Bloom e do perfil. Testes de navegador previstos em 7G. Próxima entrega em 7E é a demonstração isolada.

## 7E · Demonstração

Rota GET /api/demo/observatory sob opção explícita HERA_DEMO=1 fora de produção. O gerador determinístico (semente 707, referência São Paulo) cria até 10.000 participantes em memória, 12 meses e 27 UFs, sem Prisma, login ou gravação. Somente o catálogo territorial público é compartilhado. O painel /#demo tem identificação fixa. Build e cálculo local com 10.000 concluídos. Isolamento HTTP e medição detalhada em 7G. Próximo passo é reutilizar o PDF e gerar CSV e imagem.

## 7F · Relatórios

Relatório executivo em PDF usando a rotina local do Passaporte, CSV com proteção de fórmulas e PNG da evolução mensal. Os três formatos consultam novamente a rota protegida ou a demonstração antes de gerar o arquivo. Metadados de território, período, data, fonte, limites e marca sintética acompanham o conteúdo. Consulta anterior por cidade preservada separadamente. Próximo passo em 7G é validar arquivos e regressão, medir desempenho e atualizar QA.

## 7G · Regressão, desempenho e documentação

Concluída na raiz permanente. Node 24.19.0, npm ci com cache offline, setup, build, lint e typecheck concluídos. A [regressão](../qa/docs/controle_de_execucao.md#etapa-07--hera-insights-e-barreiras) aprovou os 91 testes anteriores e 35 novos. São 70 de site e unidades, 26 integrações e 28 cenários Cypress mais um sem adaptador e um com Ollama local. Persistência e conferência dos 27 arquivos passaram separadamente. Estão documentados 40 CT-INS e 17 CT-BAR.

O [benchmark](../qa/docs/desempenho_hera_insights.md) mediu 10.000 participantes em 27 UFs, geração em 213,85 ms, mediana HTTP de 183,05 ms e P95 de 210,28 ms. O [ambiente em 3000](http://localhost:3000/) mantém oito migrations, os três serviços saudáveis e a [demonstração opcional](http://localhost:3000/#demo) habilitada. A pilha de teste foi parada e os dois volumes foram preservados. Nenhum commit, push ou deploy.

Próximas verificações fora da entrega local incluem aparelhos físicos e tecnologias assistivas, revisão técnica e jurídica de privacidade, testes concorrentes e avaliação de recursos na VPS em etapa autorizada. Veja [Insights](HERA_INSIGHTS.md), [Barreiras](HERA_BARREIRAS.md), [metodologia](METODOLOGIA_INDICADORES.md), [roteiro de validação](TESTES.md#etapa-07) e [evidências](../qa/evidencias/hera-insights/).
