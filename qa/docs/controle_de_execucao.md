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
