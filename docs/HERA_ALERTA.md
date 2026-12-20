# HERA Alerta

Protótipo educativo sem monitoramento médico contínuo, diagnóstico, triagem ou garantia de atendimento. O pedido manual e o laboratório têm contratos, botões e armazenamento distintos.

## Ajuda entre pessoas

Em **Início → Preciso de ajuda**, a titular escolhe uma opção e um ou mais vínculos com permissão `help`. Pode pedir conversa, ligação, transporte, companhia para buscar atendimento ou ajuda imediata e informar que não está bem. A tela alerta para buscar socorro sem aguardar a rede. O discador do SAMU 192 é uma ação manual, independente de envio ou confirmação.

O registro recebe um UUID, prazo e entrega individual. O pedido aparece na tela inicial e em Apoio. Só uma operação autenticada do destinatário confirma o recebimento. Leitura e resposta são diferentes. Sem rede ou com falha, a mensagem não afirma entrega. Não use o sistema como único canal. O número de emergência segue a [orientação do Ministério da Saúde](https://www.gov.br/saude/pt-br/campanhas-da-saude/2025/samu-192/samu-192/).

## Laboratório local

Exige `NODE_ENV` fora de produção, `HERA_DEMO=1` e `HERA_TRAINING=1`. Sem essas condições a rota de treinamento não é registrada e a consulta não retorna cenários. Não publicar os complementos locais. Use contas exclusivamente sintéticas no banco isolado e veja o [roteiro de demonstração](TESTES.md#etapa-10).

1. Autorize `alerts` para receber o evento. A autorização `glucose` é adicional e independente. Convide para a simulação. A outra pessoa deve aceitar. A janela dura até uma hora desde a oferta.
2. Escolha um cenário fechado. O servidor gera os valores. Não aceita medições livres nem envia o evento para terceiros fora da sessão. O contato secundário opcional também precisa estar autorizado e ter aceitado. Pode ver o evento ao consultar o vínculo após 30 segundos sem assistência. A confirmação anterior ao prazo suprime essa entrega.
3. Ambas as telas exibem **SIMULAÇÃO — Dados sintéticos. Nenhum serviço de emergência foi acionado.** A ação de contato é apenas educativa. Nenhum discador ou envio externo é aberto pelo simulador.
4. Receber, verificar o contato, confirmar assistência e encerrar são operações distintas. Nova medição cria outro evento. Encerre os anteriores manualmente. Sair, pausar ou perder o escopo encerra o acesso à sessão. Remover glicose oculta também o cenário de eventos anteriores para o destinatário.
5. O laboratório não alimenta diário, Care, Vision, documentos, Insights, Passaporte ou qualquer decisão médica. Nenhum modelo de IA participa.

## Cenários e fontes

Consulta em 19/12/2026. Os exemplos são de um adulto fictício com diabetes. Não constituem metas universais nem devem ser aplicados a crianças, gestantes ou outras populações.

| Cenário | Representação sintética |
| --- | --- |
| Meta fictícia | 108 mg/dL, sem inferir segurança |
| Baixa | 65 mg/dL |
| Muito baixa | 48 mg/dL em queda |
| Elevada | 230 mg/dL apenas como exemplo, sem limite universal de emergência |
| Mudança rápida | 91 mg/dL com tendência fictícia em queda |
| Perda de conexão | Sensor desconectado e valor ausente |
| Desatualizada | Leitura de uma hora atrás identificada como antiga |
| Alteração grave | Necessidade de auxílio independentemente da leitura, inclusive com 108 mg/dL |

A [diretriz da Sociedade Brasileira de Diabetes](https://diretriz.diabetes.org.br/tratamento-do-dm2-no-sistema-unico-de-saude-sus/) fundamenta a distinção entre alerta abaixo de 70 mg/dL e hipoglicemia clinicamente importante abaixo de 54 mg/dL. Nível 3 depende de alteração grave física ou mental que exige ajuda, independentemente do número. O laboratório só representa essa situação por seleção explícita. Em emergência real, acione o SAMU 192. Em caso de inconsciência, convulsão ou incapacidade de engolir, não ofereça alimentos nem líquidos pela boca. Consulte [SBD, Diabetes Magazine, p. 17](https://diabetes.org.br/wp-content/uploads/2026/11/DIABETESmagazine_ed13_digital.pdf#page=17) e [Ministério da Saúde](https://www.gov.br/saude/pt-br/campanhas-da-saude/2025/samu-192/samu-192/). Não há recomendação de medicamento ou dose.

## Contrato para dispositivos futuros

Em `backend/src/training.ts`, `DeviceAdapter.read(signal)` representa um fluxo assíncrono cancelável. Cada Reading identifica evento, tipo, valor ou ausência, unidade, origem, instante medido e recebido, dispositivo quando disponível, conexão e flag de simulação. A função de validade distingue registro histórico, desconexão, duplicata, valor inválido, futuro, ordem incorreta, unidade incompatível e dado antigo. A janela de cinco minutos é técnica e exclusiva do laboratório. Nenhuma conversão de unidade é aplicada. Um valor em mmol/L nunca é lido como mg/dL.

As origens possíveis são manual, exame, OCR, dispositivo e simulação. Só a última entra na função educativa. O adapter não está ligado a hardware. A interface reserva tipos para glicose, frequência cardíaca, pressão, saturação, temperatura, quedas e monitoramento gestacional, sem definir limites para os demais indicadores. Falta autenticar dispositivos, persistir sequências por origem, tratar reenvios com histórico completo, validar relógios, unidades e qualidade e obter avaliação clínica, regulatória e técnica antes de qualquer integração real. Não há certificação ou aprovação médica.
