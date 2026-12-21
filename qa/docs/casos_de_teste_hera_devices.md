# Casos de teste · HERA Devices

Os estados de execução neste catálogo são históricos. Use o roteiro de testes para verificar a versão em avaliação.

Data de execução 20/12/2026. Contas sintéticas, laboratório local. Os casos mapeiam verificações e não são somados à quantidade de testes dos executores.

| Caso | Procedimento | Resultado esperado | Execução |
| --- | --- | --- | --- |
| CT-DEV-01 | Criar conta titular e abrir Dispositivos | Nenhuma medição prévia | P · passou |
| CT-DEV-02 | Cadastrar medidor com nome | Formulário permite vincular o aparelho no OCR | P · passou |
| CT-DEV-03 | Renomear e favoritar aparelho | Nome e preferência persistem | B · passou |
| CT-DEV-04 | Arquivar com leituras prévias | Histórico preservado e nova vinculação recusada | B · passou |
| CT-DEV-05 | Reativar aparelho | Arquivado volta a falso | B · passou |
| CT-DEV-06 | Ocultar peso no painel | Preferência ausente da ordem salva | P · passou |
| CT-DEV-07 | Enviar edição simultânea com versão anterior | HTTP 409 | B · passou |
| CT-DEV-08 | Exibir central em 360, 390, 430, 768 e 1280 px, em quatro paletas | Sem transbordamento horizontal no documento | P · passou |
| CT-DEV-09 | Abrir ponto do gráfico de batimentos | Detalhes apresentados | P · passou |
| CT-DEV-10 | Exportar pressão sem selecionar nota | Prévia contém valores e omite nota, PDF baixado | P · passou |
| CT-DEV-11 | Mover favoritos e restaurar padrão em outro aparelho | Ordem persiste após login e volta ao padrão | Manual pendente |
| CT-DEV-12 | Usar VoiceOver e teclado com movimento reduzido | Foco visível e leitura ordenada sem depender de animações | Manual pendente |
| CT-DEV-13 | Filtrar histórico por período vazio | Mensagem explícita sem normalidade sugerida | Manual pendente |
| CT-DEV-14 | Verificar áreas seguras em iPhone real | Campos e botões acessíveis com teclado aberto | Manual pendente |
| CT-OCR-DEV-01 | Ler pressao.png e comparar SYS, DIA e PUL | Conferir cada campo contra o gabarito em ocr.json | P · passou |
| CT-OCR-DEV-02 | Processar menor.png com menor luz e resolução | Registrar omissões e divergências por campo | P · passou |
| CT-OCR-DEV-03 | Processar perspectiva.png | Registrar desempenho com inclinação e escala variável | P · passou |
| CT-OCR-DEV-04 | Processar reflexo.png | Documentar campos omitidos sem completá-los automaticamente | P · passou |
| CT-OCR-DEV-05 | Ler incompleto.png | Comparar apenas os campos presentes no gabarito | P · passou |
| CT-OCR-DEV-06 | Ler três números sem rótulos | Não deduzir pressão | N · passou |
| CT-OCR-DEV-07 | Receber dois valores SYS | Sistólica em branco | N · passou |
| CT-OCR-DEV-08 | Receber horário ou memória junto da unidade | Não sugerir glicose | N · passou |
| CT-OCR-DEV-09 | Extrair glicose em mmol/L com vírgula | Valor e unidade preservados | N · passou |
| CT-OCR-DEV-10 | Processar temperatura, SpO2 e peso | Valores e respectivas unidades reconhecidos nos textos de teste | N · passou |
| CT-OCR-DEV-11 | Abrir captura e cancelar | Canvas removido | P · passou |
| CT-OCR-DEV-12 | Executar OCR sem revisão | Sem POST e formulário ainda inválido | P · passou |
| CT-OCR-DEV-13 | Conferir e salvar | Modalidade OCR no histórico | P · passou |
| CT-OCR-DEV-14 | Negar câmera do iPhone | Selecionar imagem da galeria ou usar entrada manual | Manual pendente |
| CT-OCR-DEV-15 | Testar LCD físico e reflexo com visor sem dados reais | Registrar diferenças sem alegar precisão clínica | Manual pendente |
| CT-IMP-01 | Abrir export.xml | Treze compatíveis e um tipo ignorado | N · passou |
| CT-IMP-02 | Descompactar export.zip simples | Mesmo resultado que XML | N · passou |
| CT-IMP-03 | Filtrar período e frequência cardíaca | Duas fontes distinguíveis no recorte | N · passou |
| CT-IMP-04 | Declarar entidade externa XML | Leitura recusada localmente | N · passou |
| CT-IMP-05 | Usar XML truncado ou tags incompatíveis | Processamento recusado | N · passou |
| CT-IMP-06 | Processar CSV com vírgula e decimal entre aspas | Valor textual preservado | N · passou |
| CT-IMP-07 | Usar ponto e vírgula no CSV | Diastólica e decimal preservados | N · passou |
| CT-IMP-08 | Abrir CSV acima de 4 MiB | Arquivo recusado | N · passou |
| CT-IMP-09 | Pré-visualizar XML e CSV antes de confirmar | Nenhum POST para devices antes da ação | P · passou |
| CT-IMP-10 | Confirmar duas importações selecionadas | Duas linhas CSV e 13 XML gravadas | P · passou |
| CT-IMP-11 | Repetir identificador de importação | Um registro por identidade | B · passou |
| CT-IMP-12 | Reimportar após corrigir sem identificador externo | Versão anterior não reaparece | B · passou |
| CT-IMP-13 | Mapear colunas e corrigir linha inválida | Somente seleção confirmada é enviada | Manual pendente |
| CT-IMP-14 | Cancelar leitura de arquivo grande | Worker encerrado e prévia descartada | Manual pendente |
| CT-IMP-15 | Sobrepor passos e estágios de sono em duas fontes | Filtrar fonte sem total acumulado indevido | Manual pendente |
| CT-MEDICAO-01 | Enviar pressão agrupada | Ambos os componentes e pulso no mesmo evento | B · passou |
| CT-MEDICAO-02 | Registrar sono das 23 às 6 | Intervalo e fuso preservados | B · passou |
| CT-MEDICAO-03 | Submeter lote com data impossível | Nenhuma inserção parcial | B · passou |
| CT-MEDICAO-04 | Enviar valor futuro | HTTP 400 | B · passou |
| CT-MEDICAO-05 | Registrar glicose histórica | Nenhum evento de Alerta | B · passou |
| CT-MEDICAO-06 | Enviar kg como unidade de glicose | HTTP 400 | B · passou |
| CT-MEDICAO-07 | Converter libra, Fahrenheit, fração, quilômetros e horas | Normalizações conferidas com resultados esperados | B · passou |
| CT-MEDICAO-08 | Normalizar mmol/L | Unidade e número originais separados de mg/dL | B · passou |
| CT-MEDICAO-09 | Submeter passos fracionários ou saturação fracionária acima de 1 | Recusa do evento | B · passou |
| CT-MEDICAO-10 | Editar e remover medição | Versão anterior consultável antes de remoção e leitura retirada da lista | B · passou |
| CT-MEDICAO-11 | Reiniciar PostgreSQL e recriar containers de 3500 | Mesmo UUID após reinicialização e novo login | R · passou |
| CT-MEDICAO-12 | Usar marcador e comparar dias sem registros | Sem conclusão causal ou preenchimento de lacunas | Manual pendente |
| CT-SIM-01 | Iniciar, pausar e limpar sensor | Quantidade de medições clínicas não muda | P · passou |
| CT-SIM-02 | Tentar gravar modalidade Simulação | Servidor recusa | B · passou |
| CT-SIM-03 | Enviar cenário 48 ao participante autorizado | Exibição bilateral sem atualizar a página | S · passou |
| CT-SIM-04 | Confirmar assistência simulada | Titular recebe a confirmação | S · passou |
| CT-SIM-05 | Desconectar o acompanhante e reconectar | Valores somem e depois a sessão é recuperada | S · passou |
| CT-SIM-06 | Encerrar um evento de treinamento | Outro participante vê encerramento | S · passou |
| CT-SIM-07 | Mudar cenários de sensor e ocultar aba | Falhas sem leitura atual e pausa em segundo plano | Manual pendente |
| CT-DEV-PRIV-01 | Consultar sem sessão e com papel acompanhante | Leitura privada bloqueada | B · passou |
| CT-DEV-PRIV-02 | Abrir segunda conta | Sem medições da primeira | P · passou |
| CT-DEV-PRIV-03 | Conceder apenas alertas e glicose legada | Sem projeção automática do Devices | B · passou |
| CT-DEV-PRIV-04 | Permitir apenas última glicose | Uma leitura sem notas | B · passou |
| CT-DEV-PRIV-05 | Permitir apenas anteriores | Última leitura ausente | B · passou |
| CT-DEV-PRIV-06 | Revogar escopos com sessão ativa | Valores retirados, inclusive antigos | S · passou |
| CT-DEV-PRIV-07 | Alternar entre duas titulares e revogar vínculo | Conteúdo da pessoa anterior ausente | S · passou |
| CT-DEV-PRIV-08 | Expirar permissão temporária durante a consulta | Próxima consulta não entrega valores | Manual pendente |

71 casos, 59 mapeados para verificações executadas e 12 manuais pendentes. N usa scripts/device.test.mjs. B usa backend/tests/devices.test.ts. P usa scripts/devices-e2e.mjs. S usa scripts/support-e2e.mjs --devices. R usa scripts/persistence.mjs --local. A automação de persistência depende de reinício orquestrado fora do script. Os casos de benchmark medem resultados e não exigem acerto integral. Consulte o [histórico de QA](controle_de_execucao.md#hera-devices).
