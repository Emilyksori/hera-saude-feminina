# Desempenho local · HERA Insights

Medição em 19/12/2026, Node 24.19.0 em Linux. A [massa com semente 707](../evidencias/hera-insights/benchmark.json) cobriu 10.000 participantes e 27 UFs. Geração de 213,85 ms. A representação JSON não comprimida ocupou 13.424.832 bytes e a resposta nacional do painel, 10.431 bytes. O processo Node de medição usava RSS de 175 MiB após gerar e serializar a massa. O pico do processo foi 316,1 MiB até o fim da medição interna. Inclui o runtime e alocações temporárias. Não corresponde ao consumo do PostgreSQL ou de toda a pilha.

| Caminho | Mediana | P95 |
| --- | ---: | ---: |
| Motor, um mês, 10 mil sintéticas | 18,34 ms | 20,80 ms |
| Motor do painel, seis meses, mesma massa | 131,34 ms | 143,72 ms |
| HTTP local de demonstração via proxy em 3300 com leitura de JSON | 183,05 ms | 210,28 ms |
| Fastify inject com sessão, auditoria e PostgreSQL de teste | 9,54 ms | 10,05 ms |

Cada linha usa uma chamada de aquecimento descartada e 20 medições sequenciais. A mediana é a média das posições 10 e 11. P95 é o 19º valor em ordem crescente. A [integração PostgreSQL](../evidencias/hera-insights/integracao.txt) usou 80 contas sintéticas adicionais, com 60 pedidos e respostas, em banco exclusivo com as demais fixtures da suíte. É uma amostra menor, sem o transporte HTTP. As 10 mil participantes existem apenas em memória. Não houve benchmark de 10 mil contas de banco.

Na [amostra de navegador](../evidencias/hera-insights/carregamento.json), o Electron a 1250 px levou 716 ms desde a origem do relógio de navegação até encontrar as 27 geometrias no DOM. A requisição sintética levou 547 ms e o mapa local, 11 ms. A duração inclui a observação pelo Cypress. É uma amostra pontual, sem garantia de tempo de pintura ou de partida a frio.

Reproduza com o [roteiro de testes](../../docs/TESTES.md#etapa-07), incluindo `npm run build` e `node scripts/benchmark-insights.mjs --http`. Resultados variam com data, máquina e concorrência. A massa artificial é opcional para poupar memória. A avaliação de consultas simultâneas, retenção, capacidade e latência na VPS NVMe 2 permanece pendente. Nenhum teste foi realizado na VPS.
