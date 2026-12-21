# Casos de teste · HERA Bloom

Os estados de execução neste catálogo são históricos. Use o roteiro de testes para verificar a versão em avaliação.

Usar somente contas sintéticas. U identifica garden.test.ts, I identifica bloom.test.ts incluindo verificações diretas do motor, B identifica o fluxo de navegador bloom-e2e.mjs e P a reabertura por persistence.mjs. M indica roteiro manual pendente. As linhas são requisitos testáveis e não somam executáveis. Consulte o [controle](controle_de_execucao.md) para resultados efetivos.

| Caso | Ação | Resultado esperado | Cobertura |
| --- | --- | --- | --- |
| CT-BLOOM-001 | Abrir uma conta nova | Sem registros pessoais ou plantas | I |
| CT-BLOOM-002 | Criar jardim e mudar nome | Nome reaparece após login | B |
| CT-BLOOM-003 | Chamar sem sessão | 401 | I |
| CT-BLOOM-004 | Chamar como acompanhante | 403 | I |
| CT-BLOOM-005 | Comparar IDs de contas em contextos independentes | Planta de outra conta ausente | B |
| CT-BLOOM-006 | Alternar paletas e cinco larguras | Sem overflow horizontal no jardim | B |
| CT-BLOOM-007 | Gerar PNG local | Largura 1080 | B |
| CT-BLOOM-008 | Testar compartilhamento nativo em iPhone | Só compartilhar por ação explícita | M |
| CT-BLOOM-009 | Usar VoiceOver e teclado | Acessar lista, escolha de destino e confirmação | M |
| CT-BLOOM-010 | Revogar consentimento para Insights | Sem transferência automática do Bloom, jardim preservado | I |
| CT-BLOOM-011 | Usar o dispositivo com movimento reduzido | Sem partículas ou voo | M |
| CT-BLOOM-012 | Entrar em 3000 e conferir limites | Sem seletor de cenários sintéticos | M |
| CT-GARDEN-001 | Projetar e inverter 49 bases | Coordenadas originais | U |
| CT-GARDEN-002 | Selecionar 3,3 na lista | Broto na posição | B |
| CT-GARDEN-003 | Arrastar até 4,2 | Posição persistida | B |
| CT-GARDEN-004 | Tocar para mover no Safari físico | Sem impedir rolagem fora do editor | M |
| CT-GARDEN-005 | Reorganizar duas vezes a mesma entrada | Resultado igual, sem mutação | U |
| CT-GARDEN-006 | Organizar após arrastar | Preservar fixação | B |
| CT-GARDEN-007 | Sobrepor duas bases | 400 | I |
| CT-GARDEN-008 | Usar coluna 7 em base zero | 400 | I |
| CT-GARDEN-009 | Colocar lago na borda 6,6 | Rejeitar extrapolação | I |
| CT-GARDEN-010 | Distribuir cem objetos | Excesso fica no inventário | U |
| CT-GARDEN-011 | Abrir inventário com excedente | Mostrar guardados | B |
| CT-GARDEN-012 | Sair e entrar novamente | IDs, disposição e estágio iguais | B |
| CT-GARDEN-013 | Reiniciar PostgreSQL | Preservar posição 2,4 | P |
| CT-GARDEN-014 | Recriar laboratório mantendo volume | Manter entrada e inventário | P |
| CT-GARDEN-015 | Variar horário no automático | Quatro luzes corretas | U |
| CT-GARDEN-016 | Mudar iluminação | Noite com lago e pontos de luz | B |
| CT-GARDEN-017 | Medir 10, 30, 50 e 100 itens | Registrar tempos e heap disponível | B |
| CT-GARDEN-018 | Cancelar prévia automática | Voltar à organização inicial | M |
| CT-GARDEN-019 | Girar placa e renomear | Manter orientação e texto no jardim privado | M |
| CT-DON-001 | Planejar para 2099 | Sem planta | I |
| CT-DON-002 | Declarar doze unidades | Uma planta vinculada | I |
| CT-DON-003 | Trocar categoria de entrega | Mesmo ID e outra espécie | I |
| CT-DON-004 | Cancelar entrega editada | Ocultar planta e manter versões | I |
| CT-DON-005 | Reenviar mesma chave | Sem nova recompensa | I |
| CT-DON-006 | Mudar quantidade da mesma entrega em novo registro | Rejeitar fragmentação | I |
| CT-DON-007 | Declarar por empresa | Sem planta pessoal | I |
| CT-DON-008 | Converter entrega pessoal em empresa | Rejeitar troca de origem | I |
| CT-DON-009 | Importar Journal duas vezes | Preservar registros antigos uma única vez | I |
| CT-DON-010 | Enviar quantidade negativa | 400 | I |
| CT-DON-011 | Enviar quantidade vazia ou zero | 400 | I |
| CT-DON-012 | Usar kits para absorventes | 400 | I |
| CT-DON-013 | Inserir 30 de fevereiro | 400 | I |
| CT-DON-014 | Declarar entrega futura | 400 | I |
| CT-DON-015 | Marcar confirmação institucional | 400 | I |
| CT-DON-016 | Gravar com versão concorrente | Um 200 e um 409 | I |
| CT-MED-001 | Informar medicamento vencido | Recusar recompensa | I |
| CT-MED-002 | Omitir revisão da embalagem | 400 | I |
| CT-MED-003 | Usar texto sem validade e nome | Não inferir dados | U |
| CT-MED-004 | Analisar texto rotulado sintético | Sugerir os cinco campos | U |
| CT-MED-005 | Fotografar embalagem sintética | Revisão manual sem upload, consulta clínica ou inserção em exames | M |
| CT-MED-006 | Consultar cidade sem instituição | Estado vazio sem indicação inventada | M |
| CT-MED-007 | Consultar Sorocaba | Uniso, endereço, canal e aviso de confirmação | M |
| CT-MED-008 | Concluir descarte | Cogumelos, sem declaração de entrega | I |
| CT-IMPACT-001 | Escolher mês e abrir barra | Listar registros daquele intervalo | B |
| CT-IMPACT-002 | Criar meta | Persistir a meta | B |
| CT-IMPACT-003 | Misturar unidades e pacotes | Separar totais | M |
| CT-IMPACT-004 | Abrir semana anterior | Sem alterar o terreno atual | M |
| CT-IMPACT-005 | Editar e cancelar meta | Atualizar quantidade e manter um único registro cancelado | I |
| CT-COL-001 | Recalcular conquistas | Capivara única | I |
| CT-COL-002 | Completar cinco espécies de entrega | Desbloquear capivara | B |
| CT-COL-003 | Abrir ficha de espécie bloqueada | Exibir regra sem inventar data | M |
| CT-COL-004 | Consultar ambientes | Somente Mata Atlântica ativa | M |
| CT-GAME-001 | Regar pela primeira vez | Passar de broto para muda | I |
| CT-GAME-002 | Repetir rega no dia | 400 | I |
| CT-GAME-003 | Simular inatividade longa no motor | Chegar ao estágio final sem perda | I |
| CT-GAME-004 | Forçar aceleração com modo desligado | Rejeitar | I |
| CT-GAME-005 | Acelerar apenas em 3400 | Observar alterações estruturais sem acesso a outra conta | M |
| CT-GAME-006 | Alternar aba e retornar | Suspender e retomar animação sem duplicar laços | M |

