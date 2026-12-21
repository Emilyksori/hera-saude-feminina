# Casos de teste · HERA Insights e Barreiras

Os estados de execução neste catálogo são históricos. Use o roteiro de testes para verificar a versão em avaliação.

Use somente as massas sintéticas do [roteiro isolado](../../docs/TESTES.md#etapa-07). Códigos de caso identificam verificações, várias delas no mesmo teste executável. A última coluna aponta para os conjuntos de evidências de 19/12/2026.

| Caso | Ação e pré-condição | Resultado esperado | Verificação |
| --- | --- | --- | --- |
| CT-INS-001 | Consultar sem sessão | HTTP 401 | I |
| CT-INS-002 | Abrir a rota privada como titular | HTTP 403 | I |
| CT-INS-003 | Consultar como acompanhante | HTTP 403 | I |
| CT-INS-004 | Consultar como MANAGER | Dados agregados e acesso auditado | I |
| CT-INS-005 | Consultar como ADMIN | Mesma proteção da gestão | I |
| CT-INS-006 | Consultar estado após promoção administrativa de teste | Somente papel | I |
| CT-INS-007 | Consultar anexos, espera e apoio como gestão | HTTP 403 | I |
| CT-INS-008 | Tentar cadastro privilegiado | HTTP 400 | I |
| CT-INS-009 | Somar nove pessoas com muitos registros | Ocultar a contagem | U |
| CT-INS-010 | Somar dez autorizadas | Publicar dez autorizadas | U |
| CT-INS-011 | Somar onze autorizadas | Publicar dez autorizadas | U |
| CT-INS-012 | Calcular com mês 13 | Rejeitar o recorte | U |
| CT-INS-013 | Adicionar idade como filtro de território | Rejeitar combinação | I |
| CT-INS-014 | Pedir município paulista no RJ | HTTP 400 | I |
| CT-INS-015 | Deixar residual nacional de nove pessoas | Ocultar detalhamento por UF e município | U |
| CT-INS-016 | Retirar autorização de território | Sem indicador privado da UF | U |
| CT-INS-017 | Repetir sintoma em um dia | Não contar como recorrência | U |
| CT-INS-018 | Repetir a mesma categoria em dois dias | Incluir uma pessoa recorrente | U |
| CT-INS-019 | Omitir fase histórica | Não atribuir fase atual | U |
| CT-INS-020 | Retirar só a autorização de fase | Suprimir distribuição da fase | U |
| CT-INS-021 | Consultar idades com cinco ausentes | Ocultar a decomposição | U |
| CT-INS-022 | Calcular mediana de 1, 4, 6 e 8 | Obter 5 antes da proteção | U |
| CT-INS-023 | Calcular P75 da mesma série | Obter 6,5 antes da proteção | U |
| CT-INS-024 | Solicitar P90 com menos de cem titulares | Valor nulo | U |
| CT-INS-025 | Manter pedido aberto de 01/01 a 12/03/2026 | Contar 70 dias | U |
| CT-INS-026 | Atender na data do pedido | Duração zero | U, I |
| CT-INS-027 | Ter só um pedido em aberto entre concluídos | Suprimir situações e mediana | U |
| CT-INS-028 | Concentrar 500 pedidos em uma pessoa | Ocultar contagens e quantis afetados | U |
| CT-INS-029 | Enviar especialidade livre de teste | Marcador de texto não aparece no JSON | I |
| CT-INS-030 | Ligar e desligar a demonstração em aplicações de teste | Respostas 200 e 404, sem mudança em contas | I |
| CT-INS-031 | Fazer POST na rota de demonstração | Nenhuma gravação, rota indisponível | I |
| CT-INS-032 | Selecionar SP pelo teclado no mapa | 27 caminhos e filtro estadual sincronizado | C |
| CT-INS-033 | Selecionar Sorocaba, CNES e voltar ao Brasil | Região muda e filtro municipal desaparece | C |
| CT-INS-034 | Visitar dez seções e expandir barra | Exibir pessoas e denominador | C |
| CT-INS-035 | Redimensionar para 360, 390 e 768 px | Sem rolagem horizontal na tela verificada | C |
| CT-INS-036 | Gerar CSV, PDF e PNG | Identificação sintética em CSV e PDF, assinatura PNG válida | C |
| CT-INS-037 | Exportar janeiro de 2001 | Campo suprimido vazio no CSV | C |
| CT-INS-038 | Simular HTTP 503 e repetir | Erro visível seguido dos cartões | C |
| CT-INS-039 | Gerar dez mil participantes | 27 UFs, tamanho, tempos e memória registrados | B |
| CT-INS-040 | Executar painel sem adaptador de IA | Consultas e navegação disponíveis | C |
| CT-BAR-001 | Abrir perfil sem decisões | Sete opções inicialmente desligadas | C, I |
| CT-BAR-002 | Manter autorização anterior e nenhuma nova | Finalidades vazias | I |
| CT-BAR-003 | Repetir decisão com versão antiga | HTTP 409 | I |
| CT-BAR-004 | Revogar após publicação de coorte na fronteira | Nova consulta suprime ativas, histórico mantém decisões | I |
| CT-BAR-005 | Solicitar município sem código ou duplicar finalidade | Entrada inválida | U |
| CT-BAR-006 | Selecionar transporte e distância | Aceitar resposta múltipla | I |
| CT-BAR-007 | Combinar recusa com dificuldade | Rejeitar combinação | U |
| CT-BAR-008 | Marcar ausência depois de duas barreiras | Desmarcar as anteriores | C |
| CT-BAR-009 | Ler ou alterar etapa alheia | HTTP 404 nas duas tentativas | I |
| CT-BAR-010 | Editar a mesma versão duas vezes | Segunda edição em conflito | I |
| CT-BAR-011 | Excluir respostas | Limpar escolhas e valores complementares | C, I |
| CT-BAR-012 | Cancelar antes do pedido ou junto com atendimento | Datas inválidas | U |
| CT-BAR-013 | Cancelar pedido válido | Encerrado, fora de realizados e pendentes | I |
| CT-BAR-014 | Interromper a busca | Categoria distinta de atendimento | U |
| CT-BAR-015 | Contar respostas repetidas e múltiplas | Pessoa contada uma vez por opção, soma pode exceder 100% | U |
| CT-BAR-016 | Responder dignidade e recarregar | Mantém resposta sem ampliar autorização | C, I |
| CT-BAR-017 | Reiniciar e recriar serviços de teste | Decisões, barreiras e dignidade preservadas inclusive após login | P |

U corresponde aos [testes locais](../../backend/tests/insights.test.ts) e [código unitário](../../backend/tests/insights.test.ts). I corresponde à [integração](../../backend/tests/integration.test.ts) e [código PostgreSQL](../../backend/tests/integration.test.ts). C corresponde ao [Cypress](../../cypress/e2e/insights.cy.js). B registra o benchmark e P registra a [persistência](../../scripts/persistence.mjs).
