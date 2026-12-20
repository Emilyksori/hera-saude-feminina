# Importação local de saúde

## Apple Health

No iPhone, abra Saúde, toque no perfil e escolha Exportar Todos os Dados de Saúde. Salve em Arquivos. Consulte as [instruções da Apple para exportar em XML](https://support.apple.com/pt-br/guide/iphone/iph5ede58c3d/ios). A HERA lê um arquivo escolhido explicitamente. Não existe sincronização com HealthKit.

O suporte é um subconjunto de HealthData com elementos Record de primeiro nível. A estrutura de exemplo foi conferida em [Taking steps in XML](https://nsaunders.wordpress.com/2017/02/01/taking-steps-in-xml/). Veja os identificadores da Apple para [passos](https://developer.apple.com/documentation/healthkit/hkquantitytypeidentifier/stepcount) e [glicose](https://developer.apple.com/documentation/healthkit/hkquantitytypeidentifier/bloodglucose). Referências consultadas em 20/12/2026. Testes usaram somente os arquivos sintéticos deste repositório.

| Sufixo Apple | Chave na HERA | Unidade aceita |
| --- | --- | --- |
| HeartRate, RestingHeartRate | heart, rest | count/min, bpm |
| StepCount | steps | count, passos |
| BodyMass | weight | kg, lb |
| BodyTemperature | temperature | degC, degF, °C, °F |
| BloodGlucose | glucose | mg/dL, mmol/L |
| BloodPressureSystolic, BloodPressureDiastolic | sys, dia | mmHg |
| OxygenSaturation | oxygen | %, fraction |
| DistanceWalkingRunning | distance | m, km |
| SleepAnalysis | sleep | duração do intervalo em min com estágio |

O prefixo é HKQuantityTypeIdentifier, com exceção de HKCategoryTypeIdentifierSleepAnalysis. Os horários no formato AAAA-MM-DD HH:MM:SS ±HHMM conservam o deslocamento no evento. A fonte aparece pelo nome na prévia local. O servidor recebe apenas Fonte 1, Fonte 2 e assim por diante. A ordem pode mudar entre exportações. Selecione uma fonte consistente e revise antes de importar. A prévia não funde fontes ou indicadores distintos. Não há soma automática de passos ou sono. Tempo na cama, sono e estágios ficam separados. Não se pareiam componentes avulsos de pressão por proximidade de horário. Metadados pessoais, medicamentos, outros tipos e correlações aninhadas não entram como leituras.

## CSV

Use o [modelo sintético](../qa/fixtures/hera-devices/leituras.csv) e o [exemplo com vírgula](../qa/fixtures/hera-devices/virgula.csv). Cabeçalhos únicos, texto UTF-8, uma linha por registro, sem quebras internas em aspas. Delimitador vírgula ou ponto e vírgula. Aceita decimal brasileiro entre aspas no CSV com vírgula. A primeira leitura propõe colunas. Ajuste o mapeamento e releia antes de confirmar. Colunas sem mapeamento são ignoradas. O campo dispositivo é um rótulo de origem, não cadastra equipamento. Origem textual vira contexto, a modalidade rastreada continua CSV. Revise identificadores e notas privadas. Não inclua dados de terceiros.

Além dos códigos da tabela, pressure utiliza valor sistólico e diastólica em mmHg com pulso opcional em bpm. activity e sleep aceitam min ou h. energy é percepção declarada em %, fat é percentual informado pela origem. Use datas AAAA-MM-DD, hora HH:MM ou HH:MM:SS e fuso ±HH:MM. CSV sem fuso e digitação local assumem −03:00. Registros de outros fusos e horários históricos de verão exigem cuidado com o deslocamento e limites de dia.

Os valores originais permanecem visíveis. Para normalização, lb × 0,45359237 dá kg, (°F − 32) × 5/9 dá °C, fração × 100 dá %, km × 1.000 dá metros e h × 60 dá minutos. count/min corresponde a bpm para frequência e count a passos nesse indicador. Glicose mantém a unidade recebida. Não se converte mmol/L em mg/dL. A visualização separa as unidades originais.

## Limites e privacidade

O worker device-worker.js lê blocos em fluxo. Cancelar encerra o worker e descarta a prévia. XML até 128 MiB, CSV até 4 MiB, ZIP até 48 MiB. O ZIP aceita uma entrada export.xml na raiz ou em apple_health_export, armazenada ou Deflate, sem senha, ZIP64 nem comentários. Valida CRC, tamanho, diretório de até 1 MiB e 2.048 entradas, razão máxima de 150 vezes e saída até 128 MiB. Depende de DecompressionStream para Deflate. Extraia o XML localmente se necessário.

Não há resolução de entidades XML ou busca de DTD. A declaração interna simples é descartada. O parser de subconjunto rejeita entidades declaradas, referências externas, estrutura de tags inconsistente, UTF-8 inválido e fragmentos incompletos acima de 65.536 caracteres. Não substitui um validador XML genérico. Há limite de 500 mil registros, prévia dos primeiros 2.000 após filtros e lote de até 500 selecionados. Restrinja o período antes de processar arquivos extensos. Em CSV, linhas inválidas podem ser corrigidas na prévia. Arquivos XML diferentes do subconjunto podem precisar de conversão externa feita pela própria usuária.

Só a confirmação envia as linhas marcadas. A prévia calcula duplicatas internas e compara com até 500 leituras recentes. O servidor confere o histórico completo transacionalmente, inclusive versões anteriores corrigidas. Um ID externo repetido na mesma origem, fonte, aparelho e indicador tem precedência sobre os outros campos. Sem ID externo são considerados instante, fim, valor decimal, unidade, componentes e estágio. Eventos semelhantes de outras fontes podem coexistir. Não há inferência de duplicidade aproximada.
