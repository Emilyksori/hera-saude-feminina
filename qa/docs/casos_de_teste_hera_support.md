# Casos de teste · HERA Support e HERA Alerta

Os estados de execução neste catálogo são históricos. Use o roteiro de testes para verificar a versão em avaliação.

Usar contas sintéticas em QA isolada. Salvo indicação contrária, considerar vínculo confirmado, escopo e item pertinentes autorizados. Para negações, retirar somente a condição citada. Consulte o [procedimento](../../docs/TESTES.md#etapa-10).

U indica unidade em training.test.ts, I integração em network.test.ts, B navegador em support-e2e.mjs e P reinício com persistence.mjs. M indica caso manual pendente. Um mesmo teste executável pode verificar mais de uma linha. O [controle de execução](controle_de_execucao.md) separa as contagens.

| Caso | Ação e pré-condição | Resultado esperado | Verificação |
| --- | --- | --- | --- |
| CT-SUP-001 | Gerar convite autenticado | Hash persistido sem código na listagem e QR local na resposta | I |
| CT-SUP-002 | Abrir novo convite sem selecionar escopos | Nenhuma permissão marcada | B |
| CT-SUP-003 | Inspecionar convite válido | Mostrar o vínculo antes do aceite | I |
| CT-SUP-004 | Usar código vencido | Recusar a inspeção | I |
| CT-SUP-005 | Cancelar e tentar aceitar | Acesso negado | I |
| CT-SUP-006 | Regenerar o convite | Código anterior perde a validade | I |
| CT-SUP-007 | Reutilizar o mesmo código | Segundo aceite recusado | I |
| CT-SUP-008 | Titular tenta aceitar o próprio convite | Recusa | I |
| CT-SUP-009 | Duas contas aceitam o mesmo código simultaneamente | Um único vínculo criado | I |
| CT-SUP-010 | Exceder tentativas por minuto | HTTP 429 | I |
| CT-SUP-011 | Aceitar e aguardar a titular | Painel sem dados até confirmar identidade | B |
| CT-SUP-012 | Enviar check-in individual com duas categorias | Outra tela recebe emoção e necessidade sem recarga | B |
| CT-SUP-013 | Enviar tarefa a duas pessoas | Recusar a atribuição múltipla | I |
| CT-SUP-014 | Aceitar tarefa e registrar início e conclusão | Situação final da responsável fica concluída | I |
| CT-SUP-015 | Compartilhar etapa SUS com campos privados | Omitir motivo, unidade e especialidade | I |
| CT-SUP-016 | Remarcar consulta aceita | Atualizar ambas as datas, limpar aceite e recibos | I |
| CT-SUP-017 | Cancelar etapa e tentar responder | Ocultar detalhes e recusar resposta | I |
| CT-SUP-018 | Registrar transporte em Barreiras e revisar | Criar pedido só após envio e exibir aceite de volta | B |
| CT-SUP-019 | Cadastrar link HTTP, com credenciais, arquivo ou script | Rejeitar todos | U |
| CT-SUP-020 | Reservar desejo e repetir em segunda conta | Segunda reserva bloqueada, prévia da titular sem reserva | I |
| CT-SUP-021 | Revogar vínculo que mantinha reserva | Outra conta pode reservar | I |
| CT-SUP-022 | Reiniciar PostgreSQL de QA e entrar novamente | Convite pendente persiste sem revelar código | P |
| CT-SUP-023 | Exibir painel nas quatro paletas e larguras 360, 390, 430, 768 e 1280 | Documento sem rolagem horizontal | B |
| CT-SUP-024 | Ler QR pela câmera de iPhone e entrar em conta nova | Revisar a solicitação no Safari | M |
| CT-SUP-025 | Navegar por teclado e VoiceOver nas quatro paletas | Foco visível, descrição e controles acessíveis | M |
| CT-PRIV-001 | Consultar sem cookie | HTTP 401 | I |
| CT-PRIV-002 | Enviar escrita de outra origem | HTTP 403 | I |
| CT-PRIV-003 | Acompanhante tenta alterar permissões | Recusar mudança | I |
| CT-PRIV-004 | Convidar duas pessoas com escopos disjuntos | Cada uma recebe somente a sua parte | I |
| CT-PRIV-005 | Consultar vínculo de outra conta | Recusar o acesso | I |
| CT-PRIV-006 | Comparar prévia com projeção de necessidades | Campos coincidem | I |
| CT-PRIV-007 | Usar conta titular como acompanhante | Vínculo válido sem acesso aos dados de outra pessoa | I |
| CT-PRIV-008 | Trocar entre duas titulares em três contextos | Conteúdo anterior sai do painel | B |
| CT-PRIV-009 | Pausar e tentar responder | Lista sem itens e resposta recusada | I |
| CT-PRIV-010 | Retomar durante o prazo | Itens vigentes disponíveis | I |
| CT-PRIV-011 | Revogar e criar novo vínculo com a mesma pessoa | Entregas da geração anterior indisponíveis | I |
| CT-PRIV-012 | Retirar emoção e autorizar novamente | Texto anterior continua privado | I |
| CT-PRIV-013 | Revogar todos os vínculos | Nenhuma projeção anterior disponível | I |
| CT-PRIV-014 | Compartilhar nome sem insulina | Campo negado ausente da resposta | I |
| CT-PRIV-015 | Adicionar nota privada ao corpo de assistência | Validação rejeita campo extra | U |
| CT-PRIV-016 | Permitir glicose e tentar compartilhar sono | Sono negado inclusive nas últimas medições da ficha | I |
| CT-PRIV-017 | Retirar destinatário na edição | Leitura e resposta recusadas à pessoa retirada | I |
| CT-PRIV-018 | Vencer item ou vínculo no banco sintético | Impedir nova resposta ou consulta | I |
| CT-PRIV-019 | Editar preservando a validade | Timestamp original permanece idêntico | I |
| CT-PRIV-020 | Escolher validade curta e reabrir o formulário | Opção de manter o prazo aparece selecionada | B |
| CT-PRIV-021 | Inspecionar logs de proxy em homologação futura | Sem convite ou conteúdo pessoal | M |
| CT-ALERT-001 | Registrar pedido manual na home | Existe link manual do discador e retorno da resposta sem chamada | B |
| CT-ALERT-002 | Iniciar laboratório sem aceite bilateral | Recusar | I |
| CT-ALERT-003 | Gerar cenário de 48 mg/dL | Duas sessões mostram o valor e não oferecem discador no laboratório | B |
| CT-ALERT-004 | Simular 53 mg/dL | Nível 2 | U |
| CT-ALERT-005 | Simular 54 mg/dL | Nível 1 | U |
| CT-ALERT-006 | Simular 69 mg/dL | Nível 1 | U |
| CT-ALERT-007 | Simular 70 mg/dL | Sem sinalização de baixa pelo limite | U |
| CT-ALERT-008 | Selecionar alteração grave com 108 mg/dL | Gravidade explícita independente do número | U |
| CT-ALERT-009 | Simular 48 sem quadro grave | Não atribuir nível 3 | U |
| CT-ALERT-010 | Usar mmol/L | Leitura incompatível, sem conversão | U |
| CT-ALERT-011 | Omitir unidade | Leitura inválida | U |
| CT-ALERT-012 | Usar valor negativo ou não finito | Leitura inválida | U |
| CT-ALERT-013 | Usar data futura ou malformada | Excluir interpretação educativa do valor | U |
| CT-ALERT-014 | Repetir identificador | Detectar duplicata | U |
| CT-ALERT-015 | Reenviar horário anterior ou igual | Detectar fora de ordem | U |
| CT-ALERT-016 | Simular sensor desconectado | Não gerar valor | U |
| CT-ALERT-017 | Usar leitura antiga | Sinalizar desatualização | U |
| CT-ALERT-018 | Importar resultado OCR e medição manual | Sem disparo de alerta e sem referência privada | I |
| CT-ALERT-019 | Submeter fonte de dispositivo à função educativa | Excluir do simulador | U |
| CT-ALERT-020 | Repetir início do mesmo evento | Não duplicar | I |
| CT-ALERT-021 | Manter dois eventos simultâneos e encerrar o mais recente | Mostrar nova medição e encerramento | B |
| CT-ALERT-022 | Assistência antes do prazo do secundário | Suprimir escalonamento | I |
| CT-ALERT-023 | Antecipar disponibilidade no banco sintético sem resposta | Secundário autorizado recebe evento sem glicose | I |
| CT-ALERT-024 | Retirar glicose sem retirar alertas | Eventos anteriores e novos sem valor | B |
| CT-ALERT-025 | Revogar vínculo com a sessão aberta | Remover dados e alertas da tela | B |
| CT-ALERT-026 | Construir o servidor em modo produção | Rota de treinamento ausente | I |
| CT-ALERT-027 | Percorrer cenários alto e queda rápida | Rotular como simulação e não inferir emergência universal | M |
| CT-NOT-001 | Consultar entrega antes de confirmação | Received permanece ausente | I |
| CT-NOT-002 | Confirmar recebimento, visualização e resposta | Carimbos distintos persistem | I |
| CT-NOT-003 | Responder por um vínculo entre dois | Segundo destinatário segue sem resposta | I |
| CT-NOT-004 | Reenviar resposta com versão antiga | Conflito sem duplicidade | I |
| CT-NOT-005 | Marcar como lido o aviso alheio | Não alterar o aviso | I |
| CT-NOT-006 | Marcar o próprio aviso e consultar novamente | Persistir leitura sem expor descrição | I |
| CT-NOT-007 | Desconectar navegador | Mostrar falha e remover medição da tela | B |
| CT-NOT-008 | Reconectar | Recuperar evento autorizado | B |
| CT-NOT-009 | Confirmar assistência | Titular vê a atualização sem recarga | B |
| CT-NOT-010 | Ativar e depois silenciar som e vibração em aparelho compatível | Respeitar opções e manter texto | M |
| CT-MOM-001 | Consultar bilhete antes da abertura | Texto privado ausente | I |
| CT-MOM-002 | Abrir e favoritar mensagem | Mostrar o texto e permitir desfavoritar | B |
| CT-MOM-003 | Destinatário tenta excluir mensagem | Recusar exclusão | I |
| CT-MOM-004 | Autor exclui a própria cápsula | Texto indisponível ao destinatário | I |
| CT-MOM-005 | Acompanhante envia e titular favorita | Autoria preservada e exclusão possível pelo remetente | I |
| CT-MOM-006 | Abrir envelope com movimento reduzido | Mensagem legível sem depender da animação | M |
