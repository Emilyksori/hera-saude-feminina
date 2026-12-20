# Desempenho local · HERA Devices

20/12/2026. Chromium 161.0.8219.4 via Playwright no Arch Linux, 390 × 844 inicialmente. Pilha Docker isolada na porta 3500. As amostras são locais, sem teste de carga. Não representam desempenho na VPS ou no iPhone.

| Medida | Resultado observado | Método |
| --- | ---: | --- |
| Navegação inicial da titular | 35 ms | PerformanceNavigationTiming, antes das tarefas assíncronas |
| CSV de duas linhas, leitura até a prévia | 73 ms | Playwright, inclui interação e worker |
| XML com 14 entradas, leitura até a prévia | 68 ms | 13 compatíveis e 1 ignorada |
| Dez PNG sintéticos, mediana do OCR | 1.300 ms | Vision e extração, sem tempo de revisão |
| Menor e maior tempo de OCR | 1.207 a 1.533 ms | Uma medida por imagem |
| Heap JS ao final da sessão da titular | 5.301.155 bytes | performance.memory com informação precisa ativada, não é pico nem memória total |
| Cenário 48 mg/dL visível na outra sessão | 3.890 ms | Ação de envio, persistência e atualização da interface |
| Assistência retornada | 816 ms | Ação no acompanhante até mensagem na titular |
| JS e CSS específicos | 73.662 bytes | wc -c public/device*, sem compressão ou scripts reaproveitados |

Amostra Docker no laboratório durante o roteiro de rede, em MiB e CPU. Frontend 36,21 e 0,46%, backend 176,4 e 3,70%, PostgreSQL 34,71 e 1,35%. Em outra leitura após os testes, respectivamente 49,36 e 0%, 164,1 e 0,05%, 24,56 e 0%. Não são máximos. OCR e descompactação rodam no cliente. ZIP real extenso, pico de memória no Safari e latência em rede móvel seguem pendentes.

[Execução principal](../evidencias/hera-devices/execucao.txt) · [OCR por campo](../evidencias/hera-devices/ocr.json) · [Sessões](../evidencias/hera-devices/rede/duas-sessoes.txt) · [Capturas](../evidencias/hera-devices/)
