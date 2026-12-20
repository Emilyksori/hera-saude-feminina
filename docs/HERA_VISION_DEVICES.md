# HERA Vision · leitura de visores

Escolha Dispositivos → Escanear, o tipo de aparelho e a câmera traseira ou a galeria. Centralize o visor, mantenha as unidades e rótulos, evite reflexos e iluminação insuficiente. Use os controles de recorte, deslocamento, contraste e rotação de 90 graus. A câmera é a captura nativa do navegador. O sistema pode abrir um seletor de arquivos. Se não houver permissão, use uma imagem local ou o formulário manual.

Aceita JPEG, PNG e WebP até 8 MB. A interface rejeita mais de 32 milhões de pixels após a decodificação. Limita a região processada a 1.600 px no maior lado. Não suporta HEIC diretamente. O processamento usa ImageBitmap, Canvas e o worker local do Vision, com os idiomas e licenças existentes. O Vision aplica correção de inclinação, tons de cinza e realce. Não há envio a serviço externo, nem inclusão da foto no banco, calendário, exames, PDF ou rede. O cancelamento interrompe o trabalho e limpa o arquivo da interface. O navegador controla a liberação final da memória. A captura nativa pode manter cópia no aparelho conforme o sistema.

| Tipo | Condição de sugestão |
| --- | --- |
| Pressão | SYS e DIA identificam os campos. mmHg deve estar visível. PUL ou PR com bpm permite sugerir pulso. |
| Glicose | Número isolado seguido de mg/dL ou mmol/L. O parser recusa candidatos repetidos, pedaços de horário ou identificadores de memória reconhecidos. |
| Termômetro | Decimal ou inteiro seguido de grau e C ou F. |
| Oxímetro | SpO2 seguido de número e %. O pulso com rótulo é apresentado para registro separado. |
| Balança | Número junto de kg ou lb. |

Data e hora são sugeridas em conjunto com DD/MM/AAAA e HH:MM reconhecidos. Confira a data proposta mesmo quando o app iniciar com o dia atual. Um campo ausente ou ambíguo pede preenchimento. Nenhum número é corrigido por plausibilidade. Compare a imagem com os valores, revise também aparelho e horário e marque a confirmação obrigatória. O backend exige revisão. A gravação usa a origem OCR mesmo após edição.

## Avaliação sintética

O Playwright gera dez [imagens sintéticas](../qa/fixtures/hera-devices/) com Canvas e passa cada PNG pelo Vision e pelo mesmo extrator da tela. O conjunto usa texto digital em Arial, com variações de escala, inclinação, enquadramento e reflexo. A referência é conhecida no gerador. Campos ausentes da referência, como diastólica no recorte incompleto, não integram o denominador. A revisão da tela é um teste adicional. Não há aparelho físico na amostra.

| Campos | Exatos | Parciais | Ausentes | Incorretos |
| --- | ---: | ---: | ---: | ---: |
| Sistólica | 4 | 0 | 1 | 0 |
| Diastólica | 3 | 0 | 1 | 0 |
| Pulso de pressão | 3 | 0 | 1 | 0 |
| Outros valores, incluindo pulso do oxímetro | 6 | 0 | 0 | 0 |
| Unidades principais | 10 | 0 | 0 | 0 |
| Total | 26 | 0 | 3 | 0 |

Exato exige a mesma string. Parcial designa substring menor e não vazia. Os três campos ausentes ocorreram sob reflexo. Veja [resultado campo a campo](../qa/evidencias/hera-devices/ocr.json). Os 89,7% observados aqui não estimam precisão em pessoas ou aparelhos reais.

Uma rotina de sete segmentos exigiria isolar cada dígito e tratar polaridade, bordas, pontos decimais e segmentos apagados. Sem amostra física rotulada, o risco de sugerir dígitos errados motivou manter o reconhecimento conservador e revisão manual. Não há retificação de perspectiva, classificação de qualidade clínica ou leitor especializado de sete segmentos nesta etapa.
