# HERA Care

Em **Início → HERA Care → Ver análise completa**, a titular pode revisar o diário, os inícios de menstruação e os resultados confirmados do Vision. A tela começa com 30 dias. Toque em uma barra para abrir os registros usados. A opção **Preparar minha consulta** leva o período ao Passaporte de saúde.

## Arquitetura e origem dos dados

- `backend/src/care-engine.ts` contém funções puras. Recebem datas civis e coleções explícitas. A camada de rotas em `backend/src/care.ts` lê PostgreSQL com Prisma em uma transação de leitura com isolamento `RepeatableRead`. Não há tabelas de agregados ou tarefas agendadas.
- A API verifica sessão e perfil de titular. Todos os relacionamentos partem do identificador da sessão. As consultas analíticas leem apenas campos estruturados. A resposta contém a revisão e identificadores de episódios ou posições de exames para abrir os originais. O cliente rejeita análises com revisão divergente.
- A migration aditiva `202612180006_care_phase` cria `Symptom.phase` opcional, com domínio 0 a 4. Antes existia apenas a preferência atual. Registros antigos conservam valor nulo até uma edição explícita. No formulário, confira a fase sugerida a partir da preferência, especialmente ao retroagir a data. Um relato rápido de hoje usa a fase atual.
- `public/care.js` é um script clássico carregado antes de `public/hera-ai.js`. Reutiliza cartões, variáveis de tema, gráfico do Vision e editor de episódios. A análise ampliada usa janelas móveis. O cartão resumido anterior conserva seu recorte de meses do calendário.
- As seis rotas, limites e formatos estão na [API](API.md#hera-care). A consulta e a geração do resumo não alteram dados. A aplicação não fornece a gestores ou acompanhantes as informações do Care.

## Regras de cálculo

| Informação | Definição |
| --- | --- |
| Calendário | Hoje em `America/Sao_Paulo`. Uma data do PostgreSQL representa um dia civil. Aritmética em UTC sobre as datas sem horário evita deslocamentos. As duas pontas são inclusivas. |
| Períodos | Para N dias, início = fim − (N − 1) dias. Para 6 ou 12 meses, retroceder os meses, limitar o dia ao último do mês de destino e começar no dia seguinte. O personalizado usa as duas datas indicadas. |
| Comparação | L = fim − início + 1. Janela anterior de início − L até início − 1. Mudança = atual − anterior. Só há diferença se ambos os lados tiverem observações válidas para aquela métrica. O mesmo se aplica a cada sintoma. |
| Diário | Episódios = quantidade de entradas. Dias = quantidade de datas distintas. O total do diário inclui relatos, menstruação e ausência de dor declarada. Frequência de sintomas, pares, proximidade e agrupamento por fase excluem os rótulos vazios, “Sem dor”, “Menstruação” e “Relato livre”. Intensidade zero não exclui um sintoma nomeado. |
| Recorrência | Por tipo exato e mês civil AAAA-MM, contar episódios e datas distintas. Ordenar a frequência por episódios. Os gráficos não interpolam dias sem anotações. |
| Pares | Para cada dia, formar uma vez cada par de tipos distintos. Somar datas e manter os episódios envolvidos. O diário não informa horários suficientes para estabelecer simultaneidade ou causalidade. Acima de 100 mil associações episódio-par, omitir todos os pares e sugerir reduzir o período. |
| Dor | Soma das intensidades dividida por n de valores preenchidos de 0 a 10. Máxima é o maior desses valores. Repetir por dia, mês, tipo e ciclo. Diferenças usam médias antes do arredondamento. |
| Duração | Somar horas declaradas e dividir por n de durações preenchidas para a média. Zero conta. A soma não desconta sobreposição. Não se infere tempo contínuo com sintomas. |
| Rotina | Retirar respostas ausentes e “Não informado”. Contar dias distintos com resposta diferente de “Sem impacto”. Repetir separadamente para “Trabalho interrompido” e “Faltei à aula”. Um dia pode entrar em ambas as categorias. |
| Ciclos | Apenas na fase Ciclo. Ordenar inícios únicos no recorte. Duração = próximo início − início. Cada episódio entre esses dois inícios pertence ao primeiro, excluído o dia do próximo. O último intervalo fica aberto. Registros anteriores ao primeiro início não são atribuídos a ciclos. |
| Distribuição e proximidade | Média das durações completas, mediana dos valores ordenados (média dos dois centrais se n for par) e amplitude máxima − mínima com pelo menos duas durações. Comparação de dor apenas entre ciclos completos consecutivos. Proximidade = distância de até três dias de algum início, contando o episódio uma vez. É um recorte descritivo. |
| Método e fase | Mostrar o método habitual informado e, se houver início, situá-lo em relação aos ciclos. Não extrapolar uso contínuo, ovulação ou proteção. Gestação, pós-parto, menopausa e saúde geral ocultam o painel menstrual. O histórico por fase usa o episódio, sem preencher lacunas com a fase atual. |
| Exames | Chave = marcador sem espaços externos, Unicode NFC, minúsculas e unidade literal. Ordenar por data decrescente. Empate em qualquer ponta impede a comparação. O desempate por posição serve só à apresentação. Usar o valor revisado, aceitar vírgula ou ponto decimal e calcular com Decimal. |
| Mudança laboratorial | Δ = valor atual − anterior. Diferença absoluta = módulo de Δ. Percentual = 100 × Δ / anterior, somente com anterior diferente de zero. A referência é transcrita como informada. Não há conversão de unidades, faixas inferidas nem interpretação clínica. Os valores originais de leitura permanecem disponíveis no Vision. |

Médias, diferenças de médias e percentuais são arredondados a duas casas. Contagens iguais a zero descrevem registros. Sem observações, médias, máximas, duração total e diferenças ficam indisponíveis. Uma mudança no hábito de preencher o diário também altera as contagens.

## Consulta e privacidade

O Passaporte aberto pelo Care começa sem itens selecionados. Confira período e filtros antes de selecionar. Selecione episódios, campos, medicamentos, exames e documentos individualmente. Perguntas e medicamentos digitados são opcionais. Relatos e notas privadas têm controles próprios. Registros íntimos ficam fora do fluxo. Um documento estruturado inclui apenas identificação, categoria e data. Outros documentos selecionados podem incluir texto. Imagens, OCR integral de documentos estruturados e resultados não marcados ficam de fora.

**Gerar resumo editável** monta blocos de registros, cálculos sobre a seleção e perguntas. Blocos vazios são omitidos. A API recebe a seleção e os textos digitados, sem gravar o resumo. Revise o conteúdo antes de baixar. O PDF editado contém o texto visível no editor, sem os gráficos da prévia simples. Alterar a seleção ou gerar novamente descarta o rascunho. O PDF baixado fica sob controle da usuária.

## Provedores opcionais

O resumo padrão do Passaporte usa textos parametrizados. A organização das seções continua sem adaptador registrado. A geração opcional do [HERA AI](HERA_AI.md) usa rotas próprias e consentimento por solicitação. A interface `Provider` de `backend/src/ai.ts` permite injetar adaptadores. O único dado permitido para organização é a lista fixa de chaves `recorded`, `calculated` e `questions`, mesmo se algum bloco estiver vazio. A resposta aceita exclusivamente uma permutação completa dessas chaves. Valores, textos e cálculos não são delegados.

| Variável | Padrão | Efeito |
| --- | --- | --- |
| `CARE_LOCAL_AI` | `false` | Permite adaptador local registrado. |
| `ALLOW_REMOTE_AI` | `false` | Exige também autorização explícita por chamada e sinal de cancelamento. O consentimento de gestão não se aplica. |
| `CARE_AI_TIMEOUT_MS` | `1500` | Tempo limite de 1 a 10000 ms por tentativa. Valores inválidos usam o padrão. |

Ordem de tentativa local, externa e fixa. Há limite de dez chamadas por minuto por instância de provedor no processo. Revogação pelo sinal interrompe a espera e invalida a resposta. Erros, limite, timeout ou saída inválida preservam o funcionamento sem geração. As flags sozinhas não habilitam tráfego. Uma futura integração externa exigiria adaptador, interface própria de consentimento e revogação e avaliação de privacidade. Não há geração livre de texto.

## Segurança e validação

O Care não diagnostica, pontua risco nem realiza triagem. Ausência de alertas não garante ausência de problemas de saúde. A tela aponta para as orientações do Ministério da Saúde sobre [UBS e UPA](https://www.gov.br/saude/pt-br/assuntos/noticias/2025/outubro/ubs-ou-upa-saiba-quando-procurar-a-unidade-mais-proxima-de-voce) e [SAMU 192](https://www.gov.br/saude/pt-br/composicao/saes/samu-192).

Consulte o [roteiro de testes](TESTES.md#qa-do-hera-care), os [casos](../qa/docs/casos_de_teste_hera_care.md), a [matriz](../qa/docs/matriz_rastreabilidade.md) e as [execuções reais](../qa/docs/controle_de_execucao.md). As verificações de largura usam Electron. Dispositivos físicos e leitores de tela ainda precisam de validação.

