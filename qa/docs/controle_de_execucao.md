# 📋 Controle de execução da HERA

## HERA Vision

**18/12/2026 · feature/fullstack-implementation**
Base Git `41648cc` com as alterações locais do Vision. As contagens são da rodada concluída, sem somar repetições durante o desenvolvimento.

<details open>
<summary>✅ Resultado da execução</summary>

| Verificação | Resultado | Evidência |
| --- | --- | --- |
| Node, setup e dependências | Node 24.19.0, `npm ci --offline --no-audit --no-fund` e `npm run setup` passaram. O arquivo local foi preservado. | Instalação observada no terminal, sem log arquivado. |
| Build, lint e verificação de tipos | Os três comandos terminaram com sucesso. | [Saída local](../evidencias/ocr/local.txt) |
| Servidor e Vitest unitário | 3 de servidor e 11 unitários passaram. | [Testes](../evidencias/ocr/local.txt) |
| Frontend e banco | Três serviços saudáveis, marcador de teste presente e 20 arquivos verificados. | [Compose e verificação](../evidencias/ocr/integracao.txt) |
| Integração em PostgreSQL | 10 de 10 passaram. O aviso do driver pg continua presente. | [Vitest](../evidencias/ocr/integracao.txt) |
| Cypress 15.21.2 em Electron 138 | 2 cenários originais e 5 do Vision passaram, sem testes ignorados. | [Log](../evidencias/ocr/cypress.txt) · [Revisão](../evidencias/ocr/vision-revisao.png) · [Evolução](../evidencias/ocr/vision-evolucao.png) |
| Persistência adicional | Após recriação, a sessão e os dados foram preservados. A releitura passou também após novo login. O Prisma encontrou 5 migrations e esquema atualizado. | [Execução](../evidencias/ocr/persistencia.txt) |

Os 31 testes automatizados não incluem o ensaio adicional de persistência. Os [casos CT-OCR](casos_de_teste_ocr.md) são verificações funcionais que podem compartilhar um mesmo teste ou envolver mais de uma suíte.

</details>

<details>
<summary>🔬 Ambiente, evidências e reprodução</summary>

- Arch Linux, Node 24, Docker Compose e PostgreSQL 17 isolado. A pilha temporária de testes usou `localhost:3300`, com SMTP e remetente vazios, volume `hera-test_pgdata`, banco `hera` para navegador e `hera_test` para integração. O backend não publicou porta no host. A consulta final encontrou zero contas em ambos.
- Use o [roteiro da porta alternativa](../../docs/TESTES.md#quando-as-portas-de-desenvolvimento-já-estiverem-ocupadas). O teste de persistência reinicia e recria somente os serviços de `hera-test`.
- O Cypress gerou as capturas com dados sintéticos. Os logs arquivados omitem sequências ANSI, caminhos pessoais e espaços finais. A execução de persistência ocorreu antes dos últimos cenários adicionais de privacidade e PDF misto.
- Os testes de largura verificam a página e o diálogo em 360, 390, 430, 768 e 1280 px. A rotina de revisão também confere as quatro paletas a 360 px. As capturas ilustram duas dessas larguras.

</details>

<details>
<summary>📱 Limites e pendências</summary>

Não foram usados laudos reais. Os casos sintéticos não medem a precisão do OCR em populações ou laboratórios. Câmera física, dispositivos iOS e Android reais, luz variável e leitores de tela continuam pendentes. Veja [bugs e observações](bugs_encontrados.md).

</details>

<details open>
<summary>⏳ Homologação manual na VPS · 4 casos pendentes</summary>

| Caso | Execução necessária | Status |
| --- | --- | --- |
| [CT-OCR-020](casos_de_teste_ocr.md#ct-ocr-020) | Câmera física, orientação, permissões e cancelamento | ⏳ Pendente |
| [CT-OCR-023](casos_de_teste_ocr.md#ct-ocr-023) | Upload no iPhone por Fotos e Arquivos | ⏳ Pendente |
| [CT-OCR-024](casos_de_teste_ocr.md#ct-ocr-024) | PDF.js e OCR no Safari para iOS e macOS | ⏳ Pendente |
| [CT-OCR-025](casos_de_teste_ocr.md#ct-ocr-025) | Revisão, sessão e privacidade do passaporte no Safari | ⏳ Pendente |

Executar após a hospedagem, em homologação isolada com HTTPS e massa sintética. Nenhum dos quatro casos foi executado. Os resultados automatizados do Electron não validam os seletores, a câmera ou o Safari em dispositivo real.

</details>

<details>
<summary>🗄️ Consolidação local de desenvolvimento · 18/12/2026</summary>

| Verificação | Resultado observado |
| --- | --- |
| Backup | Antes das migrations, foi criado um arquivo PostgreSQL em formato custom fora do repositório, com acesso restrito ao proprietário. SHA-256 conferido, leitura completa pelo pg_restore e restauração apenas do esquema em PostgreSQL 17 temporário sem rede. |
| Banco | Os checksums das três migrations anteriores coincidiram com os arquivos locais. A aplicação das duas migrations do Vision deixou cinco concluídas e nenhuma pendente. |
| Preservação | As contagens e os hashes SHA-256 dos campos preexistentes coincidiram nas 13 tabelas da aplicação antes e depois da atualização, inclusive após a subida. O histórico de migrations foi verificado separadamente. |
| Aplicação | Prisma Client 7.10.1 validado nas quatro colunas novas. Três serviços saudáveis, rotas de saúde com HTTP 200 e 20 arquivos conferidos na porta 3000. |
| Verificações locais | Build, 3 testes de servidor, 11 unitários, lint e typecheck passaram. Integrações e Cypress pertencem à rodada isolada acima. |
| Encerramento | Os três serviços de hera-test saíram com código zero. Porta 3300 livre. Os volumes de teste e desenvolvimento foram mantidos. |

</details>

## HERA Care

<details open>
<summary>✅ 18/12/2026 · feature/fullstack-implementation · base d5fba15</summary>

Massa sintética. Os 52 testes contam apenas uma rodada por suíte. A persistência e as verificações de ambiente são adicionais. Os logs foram normalizados para retirar cores do terminal e caminhos pessoais.

| Etapa | Resultado | Evidência |
| --- | --- | --- |
| Node 24.19.0, npm ci offline e setup | Concluídos. O arquivo local de ambiente permaneceu intacto. | [Local](../evidencias/hera-care/local.txt) |
| Build, lint e typecheck | Sucesso. Prisma Client 7.10.1 regenerado. | [Local](../evidencias/hera-care/local.txt) |
| Servidor e unitários | 3 + 26 aprovados | [Node e Vitest](../evidencias/hera-care/local.txt) |
| PostgreSQL de teste | 12 integrações aprovadas no banco hera_test. | [Integração](../evidencias/hera-care/integracao.txt) |
| Arquivos na porta 3300 | 21 arquivos conferidos por SHA-256. | [Conferência](../evidencias/hera-care/arquivos-3300.txt) |
| Electron 138 | 4 Care, 2 fluxos gerais e 5 Vision aprovados. Zero falhas ou cenários pulados. | [Cypress](../evidencias/hera-care/cypress.txt) |
| Persistência | Reinício, recriação, releitura na sessão e novo login confirmados com episódio, fase, média zero e resultados do Vision. | [Execução](../evidencias/hera-care/persistencia.txt) |
| Desenvolvimento | Backup privado legível. Apenas migration 006 aplicada. Conteúdo prévio das 13 tabelas preservado, três serviços saudáveis, seis rotas documentadas, consulta anônima recusada e 21 arquivos verificados. Porta 3300 encerrada com volume. | [Saída sem dados de contas](../evidencias/hera-care/desenvolvimento.txt) |

O backup e os resumos de conteúdo ficam fora do repositório. A comparação por tabela usa quantidade e SHA-256 da concatenação ordenada dos hashes das linhas JSON, retirando apenas a nova coluna de fase. A tabela de migrations foi conferida separadamente. O aviso de depreciação de consultas concorrentes do driver pg continua presente na integração. O npm também sinalizou o ciclo de suporte do ESLint 9 e scripts de instalação ainda sem política explícita.

</details>

<details>
<summary>📱 Larguras e verificações pendentes</summary>

O Cypress verificou 20 combinações de largura e paleta no Care. Amostras da janela em [360](../evidencias/hera-care/care-360-tema-0.png), [390](../evidencias/hera-care/care-390-tema-1.png), [430](../evidencias/hera-care/care-430-tema-2.png), [768](../evidencias/hera-care/care-768-tema-2.png) e [1280 px](../evidencias/hera-care/care-1280-tema-3.png). A largura é a configurada na simulação, sujeita ao ajuste da captura pelo Electron.

⏳ Persistem as pendências físicas do Vision, incluindo câmera, iPhone e Safari. Também aguardam execução manual a leitura do Care com tecnologia assistiva e a revisão do PDF no Safari móvel. Nenhuma dessas verificações recebe aprovação por emulação.

</details>

## HERA AI

**19/12/2026 · feature/fullstack-implementation** · Base Git `7bdad17` com alterações locais. Os [22 casos CT-AI](casos_de_teste_hera_ai.md) incluem 20 testes novos, uma verificação de persistência e um benchmark. As duas últimas verificações ficam fora do total da suíte.

| Verificação | Resultado | Evidência |
| --- | --- | --- |
| Ambiente limpo | Node 24.19.0, npm ci pelo cache, setup, build, lint e typecheck concluídos em cópia temporária. | [Execução local](../evidencias/hera-ai/local.txt) |
| Servidor e Vitest | 3 testes do servidor e 39 unitários, incluindo 13 novos. Transporte simulado, sem inferência. | [Resultados](../evidencias/hera-ai/local.txt#L62) |
| Integração | 14 testes em hera_test, incluindo 2 novos com provedor simulado. Seis migrations em dia. | [Integração](../evidencias/hera-ai/integracao.txt) |
| Cypress padrão | 14 cenários em Electron, incluindo 3 novos, com a aplicação em 3300. | [Regressão](../evidencias/hera-ai/regressao.txt) e [22 arquivos](../evidencias/hera-ai/arquivos-3300.txt) |
| Cypress sem IA | 1 cenário adicional sem adaptador e sem interceptações. | [Sem Ollama](../evidencias/hera-ai/offline.txt) |
| Cypress com IA real | 1 cenário adicional com as três modalidades, revisão e leitura do PDF. | [Ollama](../evidencias/hera-ai/ollama.txt) e [captura](../evidencias/hera-ai/ai-consulta-real.png) |
| Total sem contar repetições | **72 aprovados**, correspondentes a 52 anteriores e 20 novos. | [Matriz](matriz_rastreabilidade.md#hera-ai) |
| Persistência | Reinício e recriação em hera-test com preservação do volume, sessão e registros sintéticos após novo login. | [Execução](../evidencias/hera-ai/persistencia.txt) |
| Benchmark | Sete respostas com os fatos verificados e alocação integral em GPU. | [Medições](../evidencias/hera-ai/benchmark-19.json), [GPU](../evidencias/hera-ai/gpu.txt) e [método](../../docs/HERA_AI.md#benchmark-local-de-19122026) |
| Desenvolvimento | Três serviços saudáveis, banco atualizado, socket acessível, rota anônima recusada e 22 arquivos conferidos. | [Verificação em 3000](../evidencias/hera-ai/desenvolvimento.txt) |

Na primeira rodada, duas capturas de tela de AI e Care excederam o limite de 30 s no Electron. A suíte completa passou na cópia temporária com os mesmos cenários e a mesma API. A causa do timeout permanece indeterminada. Os logs arquivados são da execução concluída, sem códigos de cor e com caminhos locais abreviados. Persistem os avisos de depreciação do pg e do ESLint 9 e o aviso do npm sobre scripts de instalação.

O CT-AI-016 verificou largura em cinco tamanhos e quatro paletas. Amostras em [360](../evidencias/hera-ai/ai-360-tema-0.png), [390](../evidencias/hera-ai/ai-390-tema-1.png), [430](../evidencias/hera-ai/ai-430-tema-2.png), [768](../evidencias/hera-ai/ai-768-tema-2.png) e [1280 px](../evidencias/hera-ai/ai-1280-tema-3.png). O Electron pode ajustar a resolução da captura. Permanecem pendentes as verificações físicas em celular, Safari e leitor de tela. A execução usou apenas dados sintéticos. A pilha de teste foi parada com o volume preservado.

## HERA SUS

Execução em 19/12/2026 sobre a base `82e4183`. Node 24.19.0, PostgreSQL 17, Cypress 15.21.2 e Electron 138. A pilha isolada respondeu em 3300. A regressão usou dados sintéticos, sem depender das fontes públicas ao vivo. Os [39 casos CT-SUS](casos_de_teste_hera_sus.md) agrupam verificações de 19 testes novos. A soma contabiliza cada teste uma vez.

| Rodada | Resultado | Evidência |
| --- | --- | --- |
| Instalação e qualidade | npm ci com cache local, setup, build, lint e typecheck concluídos | [Execução local](../evidencias/hera-sus/local.txt) |
| Site e unidades | 3 testes do site e 48 do Vitest, incluindo os 9 novos | [Testes](../evidencias/hera-sus/local.txt#L55) |
| Banco isolado | Migration 007 aplicada e 18 integrações aprovadas, incluindo 4 novas | [Migration](../evidencias/hera-sus/migration-teste.txt) e [integração](../evidencias/hera-sus/integracao.txt) |
| Cypress padrão | 20 testes aprovados, incluindo 6 novos, em cinco especificações | [Regressão](../evidencias/hera-sus/regressao.txt) e [arquivos servidos](../evidencias/hera-sus/arquivos-3300.txt) |
| Cypress com IA desligada | 1 teste adicional do Care e Passaporte | [Sem Ollama](../evidencias/hera-sus/offline.txt) |
| Cypress com IA local | 1 teste adicional com as três modalidades e revisão do PDF | [Ollama](../evidencias/hera-sus/ollama.txt) |
| Total sem repetições | **91 aprovados**, incluindo os 72 anteriores e 19 novos | [Matriz](matriz_rastreabilidade.md#hera-sus) |
| Repetição após ajuste de contraste | 6 de 6 aprovados com GPS simulado autorizado e negado, limpeza da localização, larguras e cores | [Cypress SUS](../evidencias/hera-sus/sus.txt) e [ocorrências](bugs_encontrados.md#hera-sus) |
| Persistência | Reinício e recriação da pilha com volume preservado. Estado, sessão, jornada, etapa, checklist, histórico e vínculos conferidos também após novo login | [Persistência](../evidencias/hera-sus/persistencia.txt) |
| Conferências externas separadas | 49.005 CNES únicos em 5.517 municípios com resultados, 27 UFs, 49 unidades em Sorocaba. Oito páginas com HTTP 200 | [Catálogo e hashes](../evidencias/hera-sus/catalogo.txt) e [programas](../evidencias/hera-sus/programas.txt) |
| Desenvolvimento | Backup lido e verificado. Sete migrations em dia, 13 tabelas anteriores conferidas, três serviços saudáveis, rotas no Swagger e 24 arquivos conferidos em 3000 | [Backup](../evidencias/hera-sus/backup.txt) e [ambiente](../evidencias/hera-sus/desenvolvimento.txt) |
| Encerramento da pilha de teste | Três serviços de teste parados, ambos os volumes preservados | [Docker](../evidencias/hera-sus/parada.txt) |

Amostras do [painel](../evidencias/hera-sus/sus-painel.png), [Localiza](../evidencias/hera-sus/sus-localiza.png) e linha do tempo em [360](../evidencias/hera-sus/sus-360-tema-0.png), [390](../evidencias/hera-sus/sus-390-tema-1.png), [430](../evidencias/hera-sus/sus-430-tema-2.png), [768](../evidencias/hera-sus/sus-768-tema-2.png) e [1280 px](../evidencias/hera-sus/sus-1280-tema-3.png). As capturas são amostras. O Electron pode ajustar a resolução do arquivo. A largura foi medida no DOM em quatro paletas e cinco larguras em cada uma das duas telas.

Os logs tiveram caminhos locais abreviados e sequências de cor removidas. Permanecem avisos de depreciação de pg e ESLint 9 e de scripts de instalação do npm. A leitura do PDF na automação confere o arquivo gerado. A abertura sem rede em leitor externo, teclado e leitor de tela em aparelho físico, GPS real, Safari e carga na VPS continuam pendentes.

## Etapa 07 · HERA Insights e Barreiras

19/12/2026, base c2d77c4, Node 24.19.0, PostgreSQL 17 e Cypress 15.21.2 em Electron. Sob a [matriz da etapa](matriz_rastreabilidade.md#etapa-07--hera-insights-e-barreiras), os [40 CT-INS e 17 CT-BAR](casos_de_teste_hera_insights.md) são verificações agrupadas nos testes abaixo. Os 51 testes da recuperação não foram somados novamente.

| Conjunto | Anteriores | Novos | Passaram | Evidência |
| --- | ---: | ---: | ---: | --- |
| Servidor estático e unidades | 51 | 19 | 70 | [Build, testes, lint e tipos](../evidencias/hera-insights/local.txt) |
| Integração em hera_test | 18 | 8 | 26 | [PostgreSQL](../evidencias/hera-insights/integracao.txt) |
| Cypress padrão em 3300 | 20 | 8 | 28 | [Sete especificações](../evidencias/hera-insights/regressao.txt) |
| Cypress sem adaptador de IA | 1 | 0 | 1 | [Offline](../evidencias/hera-insights/offline.txt) |
| Cypress com Ollama local | 1 | 0 | 1 | [Qwen3](../evidencias/hera-insights/ollama.txt) |
| **Total único** | **91** | **35** | **126** | **Sem falhas na rodada final** |

A [persistência](../evidencias/hera-insights/persistencia.txt) passou após reinício, recriação e novo login. O [painel foi repetido](../evidencias/hera-insights/painel.txt) após ajuste da grade em desktop. A instalação foi feita com npm ci offline, setup preservando .env e geração do Prisma. A conferência dos 27 arquivos passou em [3300](../evidencias/hera-insights/arquivos.txt) e [3000](../evidencias/hera-insights/desenvolvimento.txt). O ambiente de teste foi [parado sem excluir os volumes](../evidencias/hera-insights/parada.txt).

Amostras da [visão geral](../evidencias/hera-insights/insights-geral.png), [mapa](../evidencias/hera-insights/insights-mapa.png), [celular](../evidencias/hera-insights/insights-360.png), [questionário](../evidencias/hera-insights/barreiras-360.png), [PDF](../evidencias/hera-insights/HERA_Insights_DEMO_2026-12_BR.pdf), [CSV](../evidencias/hera-insights/HERA_Insights_DEMO_2026-12_BR.csv) e [PNG](../evidencias/hera-insights/HERA_Insights_DEMO_2026-12_BR.png). Caminhos locais nos logs foram abreviados. Veja [ocorrências](bugs_encontrados.md#etapa-07--hera-insights-e-barreiras) e [desempenho](desempenho_hera_insights.md).

## Etapa 10 · 20/12/2026

Base 1a1fe6f, alterações locais, Node 24.19.0 e PostgreSQL 17. Apenas massas sintéticas. [Saída selecionada dos comandos](../evidencias/hera-support/suite.txt).

| Grupo | Anteriores | Novos | Aprovados |
| --- | ---: | ---: | ---: |
| Node e arquivos estáticos | 3 | 0 | 3 |
| Vitest de unidade | 67 | 26 | 93 |
| Integração PostgreSQL | 26 | 24 | 50 |
| Cypress original, sete arquivos | 28 | 0 | 28 |
| Cypress com e sem IA local, separados | 2 | 0 | 2 |
| Total dos executores acima | 126 | 50 | 176 |

Não somados como novos testes unitários, o script de persistência ampliado e o novo roteiro de [navegadores independentes](../evidencias/hera-support/duas-sessoes.txt) também passaram. O primeiro confirmou o convite, as jornadas e a sessão após reiniciar somente hera10-postgres-test e entrar novamente. O segundo registrou check-in, transporte, pedido manual, cápsula, dois eventos, resposta, reconexão, privacidade e troca entre duas titulares. A criação de contas é pela API de QA e a interação com a rede ocorre pelo navegador. O terceiro contexto prepara o segundo vínculo também via API. Não houve ligação ou envio externo.

Os [89 casos rastreáveis](casos_de_teste_hera_support.md) são verificações funcionais, várias agrupadas no mesmo teste. Seis permanecem manuais. O ensaio de tamanho confere a largura do documento no painel do acompanhante em Chromium nas vinte combinações, sem certificação de acessibilidade ou equivalência ao Safari. Não houve teste em produção. [Desempenho](desempenho_hera_support.md).
## Bloom · 20/12/2026

Na contagem anterior de 176 testes, entraram 6 casos de unidade do navegador e 26 testes do Bloom com Vitest. Total de **208 aprovados**, sem falhas na rodada de referência. Node 3, Vitest sem banco 99, integrações PostgreSQL 76, Cypress 28, real sem IA 1, real com Ollama 1. Build, ESLint e TypeScript passaram. As primeiras tentativas e as correções estão em [ocorrências](bugs_encontrados.md). Os fluxos Playwright e o ensaio de persistência são evidências adicionais, fora dessa soma.

- [Registro da suíte](../evidencias/hera-bloom/regressao.txt), [Playwright](../evidencias/hera-bloom/playwright.txt), [Support e Alerta em três contextos](../evidencias/hera-bloom/support.txt) e [persistência](../evidencias/hera-bloom/persistencia.txt).
- [70 casos documentados](casos_de_teste_hera_bloom.md). 54 linhas têm cobertura automatizada, algumas pela mesma execução. 16 roteiros permanecem manuais. A inspeção das capturas não substitui o teste físico.
- [Benchmark](desempenho_hera_bloom.md) e [galeria](../evidencias/hera-bloom/README.md). O laboratório 3400 é local e usa dados sintéticos. Nenhuma evidência de QA foi produzida na VPS.

## Etapa 12 · 20/12/2026

Node 24.19.0 no host. Migração 011 após backup verificável. Build, lint e typecheck concluídos sem erro. Os resultados abaixo contam testes distintos e usam a última execução de cada especificação, inclusive as repetições após 429.

| Executor | Anteriores | Novos | Passaram | Falharam ao final |
| --- | ---: | ---: | ---: | ---: |
| Node | 3 | 22 | 25 | 0 |
| Vitest unitário | 99 | 0 | 99 | 0 |
| PostgreSQL | 76 | 24 | 100 | 0 |
| Cypress padrão | 28 | 0 | 28 | 0 |
| Cypress sem Ollama e com modelo local | 2 | 0 | 2 | 0 |
| Total | 208 | 46 | 254 | 0 |

Adicionais sem inflar o total. Playwright Devices, Support com integração Devices em três contextos, Bloom em quatro contextos e persistência de 3500 passaram. Registrei [71 casos](casos_de_teste_hera_devices.md), com 59 cobertos por verificações executadas e 12 manuais em aberto. [Resumo dos executores](../evidencias/hera-devices/regressao.txt) · [Fluxo Devices](../evidencias/hera-devices/execucao.txt) · [Assistência e revogação](../evidencias/hera-devices/rede/duas-sessoes.txt) · [Benchmark](desempenho_hera_devices.md).
