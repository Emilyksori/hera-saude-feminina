# Desempenho local · HERA Support e Alerta

Em 20/12/2026, com Chromium e Docker no notebook, foram feitas três amostras durante um roteiro funcional de usuários sintéticos na porta 3300. Sem Ollama, sem carga artificial, sem acesso à VPS. [Saída dos contêineres e do sistema](../evidencias/hera-support/recursos-laboratorio.txt).

| Contêiner de demonstração | Memória observada | CPU nas três amostras | Reinícios |
| --- | --- | --- | --- |
| Frontend | 28,73 a 30,99 MiB | 0 a 10,09% | 0 |
| Backend | 171,6 a 173,4 MiB | 1,10 a 1,80% | 0 |
| PostgreSQL | 32,34 a 32,82 MiB | 0,02 a 7,38% | 0 |

A soma simultânea variou de 233,14 a 237,11 MiB. Latência HTTP local de 0,638 a 0,708 ms em `/healthz`, 1,030 a 1,199 ms em `/api/health` e 1,402 a 1,736 ms em `/api/health/db`. O sistema indicou 9.646 MiB de RAM disponíveis, swap usada de 0 MiB e 3,2 GB livres em disco. A [amostra com processos Node fora de contêineres](../evidencias/hera-support/recursos-locais.txt) é de uma execução anterior, em configuração diferente.

A [execução de navegador](../evidencias/hera-support/duas-sessoes.txt) registra a duração de navegação via PerformanceNavigationTiming e o tempo da ação até a nova informação aparecer no outro contexto. Os intervalos incluem a ação da interface e a espera do ciclo de consulta. Não representam latência de rede pura, percentis, pico de tráfego ou garantia de entrega. Há até 15 ciclos por minuto por aba ativa da rede, além das escritas e confirmações. Medir novamente com mais itens, fotos e usuários concorrentes em ambiente equivalente à futura hospedagem antes de publicar.

Na rodada final com o Compose da banca, os documentos carregaram em 35 ms para a titular e 31 ms para a conta acompanhante. O check-in apareceu em 3.851 ms, o alerta em 3.942 ms e o retorno da assistência em 818 ms. A medição de navegação não inclui toda a hidratação assíncrona do painel.
