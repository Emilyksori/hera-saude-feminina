# Plano de testes da HERA · Etapa 06

A base de comparação é o commit `82e4183`. A meta é preservar os 72 testes anteriores e verificar o uso da jornada com e sem IA, a separação de titulares, a privacidade e a preservação de dados. O [roteiro de execução](../../docs/TESTES.md#qa-do-hera-sus) detalha os comandos. Os [casos CT-SUS](casos_de_teste_hera_sus.md) e a [matriz](matriz_rastreabilidade.md#hera-sus) relacionam cada verificação à sua evidência.

## Ambiente e dados

Use Node 24, PostgreSQL 17 no projeto Compose `hera-test`, banco `hera_test`, modo de teste confirmado pela API, porta 3300 e e-mail desativado. Use contas e registros sintéticos, sem dados de pacientes, identificadores reais de usuárias ou senhas nos logs. Não execute as escritas de teste no banco de desenvolvimento. Preserve os volumes. Execute os cenários padrão sem Ollama. O provedor das integrações e as fontes de busca da regressão são simulados.

## Cobertura e critérios

| Risco | Como verificar | Critério |
| --- | --- | --- |
| Regressão da aplicação e do OCR | Instalação, setup, build, lint, typecheck, testes do site e comparação dos arquivos servidos | Sem falhas ou divergência de conteúdo |
| Data incoerente | Casos de borda, calendário e etapas vinculadas | Recusar inversões e encerrar a espera no atendimento informado |
| Exposição a outra conta | API sem sessão, perfil de gestão, duas titulares e seleções obsoletas | Bloquear leitura e alteração indevidas e manter registros independentes |
| Perda de dados | Migration aditiva em teste, recriação da pilha, sessão e novo login | Preservar o histórico e os identificadores dos vínculos |
| Busca e privacidade | Catálogo sintético e GPS simulado, filtros, erro 503 e destino do mapa | Oferecer busca manual sem incluir localização pessoal na rota |
| Preparação e exportação | Care, Vision, IA e PDF revisado | Respeitar seleção e exigir consentimento antes da inferência |
| Interface | Electron nas quatro paletas em 360, 390, 430, 768 e 1280 px | Conferir largura do painel e da linha do tempo, inspecionar amostras visuais |
| Fontes externas | Rodada independente para CNES, IBGE e páginas do Ministério | Validar leitura do pacote, cobertura e links, sem dependência externa na regressão |

## Encerramento

Registre separadamente testes, repetições, persistência, validações externas e [ocorrências](bugs_encontrados.md#hera-sus). Antes da migration de desenvolvimento, confira a soma SHA-256, o inventário e a leitura integral do backup. Compare o conteúdo anterior após a mudança. Verifique saúde, Swagger e arquivos em 3000. Guarde os relatórios sanitizados no [controle](controle_de_execucao.md#hera-sus).

A avaliação em hardware móvel, teclado e leitor de tela, Safari, GPS físico, abertura do PDF em leitor sem rede e a medição de carga na VPS são verificações complementares. Marque como pendente o que não foi executado.

## Etapa 07 · HERA Insights e Barreiras

Executar os [57 casos de verificação](casos_de_teste_hera_insights.md) agrupados por objetivo. Usar as fixtures sintéticas da suíte, aplicação isolada em 3300, banco hera_test para integração e instância de demonstração sem persistência. Antes de qualquer alteração em desenvolvimento exigir backup verificável, conforme [implementação](../../docs/IMPLEMENTACAO.md#etapa-07--insights-e-barreiras).

A regressão inclui os 91 cenários anteriores, permissões por papel, concorrência e revogação, testes de grupos limítrofes e complementos, renderização, relatórios e persistência. Bloqueiam a entrega a leitura individual pela gestão, a promoção pelo perfil, a gravação de dados sintéticos na base de desenvolvimento e uma regressão funcional confirmada. A [metodologia](../../docs/METODOLOGIA_INDICADORES.md) orienta a revisão de fórmulas. Repetir teclado e telas pequenas em navegadores e aparelhos físicos antes do uso institucional.

## Etapa 10 · Support e Alerta

O [catálogo](casos_de_teste_hera_support.md) organiza 89 verificações em cinco famílias, das quais seis são exclusivamente manuais. Prioridade para autorização negativa, vínculo concorrente, divulgação mínima, ausência de recibos presumidos, remarcação, interrupção e reconexão. Os testes não utilizam a versão publicada.

- Usar Node 24, PostgreSQL 17 de QA com dois bancos isolados, Cypress e Chromium. Desabilitar SMTP e chamadas externas. Não testar com registros clínicos reais. Seguir [TESTES](../../docs/TESTES.md#etapa-10).
- Executar a regressão, contratos e integridade da sessão. Conferir retorno HTTP e campos ausentes no servidor. Simular prazos alterando apenas registros gerados pelos próprios testes.
- Em contextos separados, verificar alertas, atualização sem recarga, alternância de pessoa e retirada de acessos. Evidências não devem conter QR, código, cookie, e-mail de login ou segredo.
- Medir localmente e separar dados de laboratório de medições em produção. Os testes de largura verificam transbordamento no painel e devem ser complementados por Safari, teclado, contraste, som e acessibilidade.
- Bloquear qualquer publicação da funcionalidade de laboratório, entrega não autorizada ou uso de dados históricos para alertas reais. A homologação manual ainda está pendente.
## Bloom · 20/12/2026

Reexecutar a base anterior sem alterar o limite de cadastros. Separar as integrações em banco exclusivo terminado em _test e o navegador em hera-bloom-lab. Nunca executar escritas na aplicação de desenvolvimento, no laboratório de Support ou no domínio público. Comparar hashes das migrations, reabrir sessão, verificar recusa entre contas e repetir persistência com recriação e o mesmo volume. Inspecionar manualmente a arte e registrar medições separadas de resultados funcionais. Consulte os [70 casos](casos_de_teste_hera_bloom.md) e o [procedimento](../../docs/TESTES.md#etapa-11).

## Etapa 12 · Devices

Validar em PostgreSQL _test e laboratório 3500 com contas sintéticas. Antes da migration aditiva, conferir dump e resguardar volumes. Executar o [roteiro](../../docs/TESTES.md) e comparar as evidências com a matriz de [71 casos](casos_de_teste_hera_devices.md). Bloquear liberação diante de vazamento por conta, confirmação fictícia, duplicação de lote, escrita sem revisão ou alerta clínico automático. Separar resultados em arquivos sintéticos e aparelhos físicos. Executar o Cypress por grupos, respeitando limites por IP.
