# Histórico de QA

As observações abaixo são de rodadas anteriores com dados sintéticos, realizadas de 18 a 21 de dezembro de 2026. Cada rodada cobriu uma revisão diferente. Para planejar uma nova execução, use o [plano de testes](plano_de_testes.md) e o [roteiro local](../../docs/TESTES.md).

## HERA Vision

A rodada de 18/12 cobriu 31 testes automatizados. O ensaio adicional confirmou releitura após recriação dos serviços e novo login. Em 21/12, a regressão de JPEG sem MIME ou extensão também foi verificada em Chromium e WebKit com HTTPS local. Câmera física, seletores do iPhone e Safari em dispositivo físico requerem [homologação manual](casos_de_teste_ocr.md#homologação-manual-após-a-hospedagem-na-vps).

## HERA Care

A rodada de 18/12 cobriu 52 testes automatizados e confirmou releitura do episódio e dos resultados do Vision após recriação da pilha de teste. A conferência em Electron cobriu 20 combinações de largura e paleta. Leitura assistiva e PDF no Safari móvel ficaram para homologação manual.

## HERA AI

A rodada de 19/12 cobriu as três modalidades com Ollama local e a continuidade do Care por regras quando o modelo estava indisponível. O ambiente usou dados sintéticos.

## HERA SUS

A rodada de 19/12 cobriu etapas da jornada, concorrência, separação de contas, consulta ao catálogo e persistência após reinício do ambiente de teste. O ensaio conferiu a estrutura do catálogo, com cobertura territorial parcial e sem verificar individualmente os horários ou endereços das unidades.

## HERA Insights e Barreiras

As rodadas locais cobriram consentimento, supressão de grupos pequenos, relatórios, filtros territoriais e persistência. A carga concorrente e a adequação para uso institucional ficaram fora do escopo.

## HERA Support e Alerta

Os ensaios em contas separadas cobriram aceites, revogação, atualização entre sessões e treinamento sintético. Safari em iPhone físico e tecnologias assistivas requerem conferência manual.

## HERA Bloom

A rodada local cobriu evolução das plantas, cancelamento e persistência do jardim após reabrir a sessão. Câmera física, toque e compartilhamento nativo em iPhone requerem verificação manual.

## HERA Devices

As verificações locais usaram arquivos sintéticos de importação e imagens de visores. O reflexo foi uma das condições que produziram omissões na leitura. Os resultados são específicos das fixtures.

## HERA Experience

As rodadas locais cobriram navegação responsiva, contraste, movimento reduzido, formulários, persistência e áreas privadas. Os casos de navegador e as verificações em dispositivos físicos estão descritos no [catálogo de Experience](casos_de_teste_hera_experience_revisao.md).

## Ocorrências

Consulte a [lista de bugs, correções e regressões](bugs_encontrados.md).
