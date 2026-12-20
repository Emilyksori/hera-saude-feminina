# Desempenho local · Bloom

Chromium headless, Playwright e laboratório em 3400, 20/12/2026. A [amostra final](../evidencias/hera-bloom/benchmark.json) usa plantas adultas variadas em canvas 1440 × 1020 com prévia de edição. Mede comandos de desenho via performance.now, não o término da composição da GPU. O primeiro desenho da tabela usa cache aquecido pela navegação. A frequência observada em 30 chamadas requestAnimationFrame por cenário é do laço de medição. A aplicação limita as animações ambientais a cerca de 15 atualizações por segundo.

| Total | Terreno | Guardados | Arranjo ms | Desenho ms | Prévia média ms | Quadros/s | Heap JS MiB |
|---:|---:|---:|---:|---:|---:|---:|---:|
|10|10|0|2,3|0,3|0,22|62,0|9,5|
|30|18|12|4,1|0,2|0,26|59,7|9,5|
|50|21|29|4,4|0,2|0,23|61,5|9,5|
|100|28|72|8,2|0,3|0,34|60,0|9,5|

O limite de árvores altas e a reserva de clareira explicam posições livres. A [primeira execução](../evidencias/hera-bloom/benchmark-inicial.json) obteve 3,9 a 4,2 quadros/s alternando luz entre a tela noturna e o benchmark diurno. Um cache de apenas um terreno causava reconstruções repetidas. A correção usa dois terrenos e o novo arranjo desenha menos árvores em cenas densas. Não atribuir toda a diferença a uma única mudança.

Salvar a organização no cenário de 50 entregas levou 31,9 ms em uma solicitação do navegador. Os três arquivos novos somam 75.371 bytes antes de compressão. A folha de estilos carregou em 6,3 ms, bloom.js em 2,3 ms e bloom-art.js em 2,1 ms no loopback. O heap reportado pelo Chromium é aproximado, exclui alocações de GPU e não mede toda a RAM da aba. Não extrapolar para Safari ou VPS.

Amostra de docker stats em 3400 durante a verificação local da regressão de rede, sem teste de carga. Frontend 40,45 MiB e 0,01% CPU, backend 201,3 MiB e 0,06%, PostgreSQL 26,02 MiB e 0,00%. Em 3000 na mesma amostra, respectivamente 95,97, 240,2 e 48 MiB. Não são picos nem custos exclusivos do Bloom.
