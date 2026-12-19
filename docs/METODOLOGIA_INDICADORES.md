# Como ler os indicadores

O HERA Insights descreve a atividade voluntária de usuárias da HERA. Há seleção de participantes, consentimento opcional, informação incompleta e possibilidade de registros repetidos. Os resultados não estimam prevalência populacional, cobertura assistencial, causa, diagnóstico, prazo de atendimento ou posição em fila do SUS.

## Tempo, autorização e território

O calendário civil é o de São Paulo. O recorte vai do primeiro ao último dia do mês escolhido, limitado a hoje. Cada série tem seis competências consecutivas. O mês atual é parcial. A diferença absoluta usa o valor publicado no mês menos o publicado no anterior, somente se ambos estiverem disponíveis. A autorização é verificada no momento da consulta, inclusive para fatos históricos. Correções, novos registros e revogações podem mudar as séries.

O universo inclui contas USER já criadas até o fim do recorte e com pelo menos uma autorização temática entre sintomas, pedidos, barreiras e dignidade. As decisões de idade, fase e município apenas detalham os temas autorizados. Cada pessoa entra no total nacional uma vez por indicador. Estado e município usam o município atual selecionado para estatísticas, com código de seis dígitos e UF do catálogo. Essa escolha não indica a unidade de atendimento nem o endereço na data do episódio. Sem a permissão de território, só há participação nacional.

## Pessoas e registros

| Indicador | Unidade e cálculo | Base de referência |
| --- | --- | --- |
| Autorizadas | Titulares distintas elegíveis | Contas com autorização temática vigente |
| Ativas | Pessoas com ao menos um episódio estruturado, pedido, resposta válida sobre barreiras ou resposta sim/não de dignidade | Autorizadas |
| Diário | Pessoas com categoria estruturada no mês | Ativas com sintomas autorizados |
| Recorrência | Pessoas com a mesma categoria de sintoma em pelo menos dois dias distintos do mês. Sem dor e Menstruação não qualificam recorrência | Participantes do diário |
| Sintomas | Frequência em episódios e pessoas distintas por categoria | Participantes do diário |
| Impacto e fase | Pessoas por opção válida no episódio. A fase exige permissão adicional e informação histórica explícita | Participantes do diário |
| Idade | Pessoas ativas por faixa, calculada no banco até a data final do recorte, se autorizado e com nascimento informado | Ativas |
| Solicitações | Número de etapas de consulta, encaminhamento, exame ou retorno com solicitação no mês | Pedidos autorizados de todas as jornadas |
| Especialidade e tipo | Número de pedidos e pessoas por categoria. Especialidade aceita somente coincidência com lista fechada | Pessoas com pedidos |
| Responderam | Titulares que indicaram alguma opção válida, inclusive ausência de dificuldades | Respostas do mês da última edição |
| Relataram barreiras | Pessoas com pelo menos uma dificuldade | Respondentes válidas da pergunta principal |
| Barreiras por opção | Pessoas que marcaram cada opção em uma ou mais etapas | Respondentes válidas da pergunta principal |
| Complementares e dignidade | Uma pessoa com ao menos um sim por pergunta | Pessoas com sim ou não para cada pergunta |
| CNES | Número de estabelecimentos distintos no catálogo publicado, independente do período | Recorte do HERA Localiza, sem inferência de vagas |

Relatos livres, documentos, texto clínico e localizações individuais não entram nos indicadores. Recusas e perguntas puladas não constituem um não. Categorias podem se sobrepor e os percentuais podem somar mais de 100%. Os gráficos mostram pessoas ou registros conforme a legenda. Cada percentual é 100 vezes a contagem publicada de pessoas da categoria dividida pela base publicada de pessoas, arredondado ao inteiro mais próximo. Pessoas sem dimensão autorizada podem permanecer na base temática, por isso o detalhamento não precisa cobrir o total.

## Esperas

A coorte é definida pelo mês do pedido, inclusive em jornadas finalizadas e arquivadas. A necessidade inicial e o acompanhamento avulso ficam fora. A referência para o desfecho é a data da consulta ao painel, em São Paulo, inclusive nas coortes antigas.

- Realizados têm atendimento até a referência. Duração em dias corridos igual à data do atendimento menos a data do pedido. No mesmo dia a espera é zero.
- Cancelados e interrompidos têm encerramento sem atendimento até a referência. Ficam fora das duas distribuições.
- Pendentes não têm atendimento nem encerramento até a referência. Duração igual à referência menos o pedido. É uma espera ainda em curso.
- Faixas de 0 a 7, 8 a 30, 31 a 90, 91 a 180 e mais de 180 dias. Cada distribuição mostra pedidos. O percentual usa titulares distintos na faixa sobre titulares do desfecho correspondente. Uma pessoa pode ter vários pedidos.
- Ordenam-se as durações dos pedidos. Para quantil q, a posição com índice inicial zero é (n − 1) × q. Interpola-se linearmente entre vizinhos. A mediana usa q = 0,50. P75 e P90 das concluídas usam 0,75 e 0,90. A publicação aproxima para o múltiplo de cinco dias mais próximo. Coortes recentes têm menos tempo para concluir pedidos. A mediana das concluídas pode subestimar esperas longas ainda abertas.

## Proteções e riscos

1. Exigir dez titulares distintos por célula, mesmo quando houver muitos registros de uma pessoa. Contagens privadas caem para 5 × piso(n/5). A mediana exige 20 titulares, P75 exige 40 e P90 exige 100. O motor oculta contagens de pedidos, categorias e quantis afetados quando uma pessoa concentra mais de 20% dos registros daquela célula.
2. Proteger também o complemento de ativas, recorrência, barreiras e proporções. Se houver menos de dez outras pessoas na base, ocultar o valor. Se uma situação de pedido tiver grupo pequeno, bloquear a decomposição por situação e as estatísticas dependentes. Distribuições fechadas têm supressão conjunta de categorias pequenas. Ausências de idade, fase, impacto e especialidade entre uma e nove pessoas também bloqueiam o detalhamento.
3. Aplicar hierarquia fixa Brasil → UF → município. Para cada indicador, exigir publicação no nível superior e ao menos dez pessoas fora da subdivisão. Se a diferença entre o total e os filhos publicados deixar de uma a nove pessoas, ocultar o detalhamento e recalcular os dependentes antes de abrir o nível seguinte. Não são aceitos cruzamentos com idade, sintomas, especialidade ou intervalos livres.
4. A API sinaliza ausência e supressão com o mesmo valor nulo. Gráficos e arquivos usam os mesmos agregados. O CNES é público e fica fora dos cortes de privacidade. A consulta anterior por cidade permanece independente e define recorrência como mais de um dia de diário, qualquer que seja o sintoma.
5. Não há garantia de anonimização. Comparações repetidas após edições, arredondamentos próximos de limites, sobreposição de grupos e conhecimento auxiliar podem revelar mudanças. O servidor limita requisições, audita consultas reais e não mantém cache de indicadores privados. Uma tela aberta e arquivos salvos podem conservar uma visão anterior. Antes de uso institucional, revisar os riscos de composição temporal, a retenção e as permissões com as equipes técnica e jurídica.
