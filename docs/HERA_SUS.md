# HERA SUS

A jornada ajuda a lembrar o que foi solicitado, acompanhar o tempo que passou e organizar informações para a conversa com a equipe de saúde. A intenção é reduzir a perda de informações entre atendimentos. Ainda não houve estudo de impacto com usuárias.

## Auditoria e decisões

Base `82e4183`, branch `feature/fullstack-implementation`. O atalho da tela inicial, a aba SUS e o lembrete pessoal já existiam. O painel anterior tinha oito exemplos de Sorocaba, uma lista geral de documentos, registros avulsos em `Appointment`, medicamentos, links oficiais e acesso ao Passaporte. O diário usa IDs, enquanto exames eram identificados pela posição na lista. A troca de posição poderia associar um resultado diferente a uma jornada.

- A tela inicial conserva a mesma composição. A aba SUS reúne jornadas, espera, direitos e Passaporte. O atalho **Encontrar unidade** abre o mesmo diálogo nos dois pontos de entrada.
- O acompanhamento rápido permanece disponível. **Usar como início de jornada** prepara uma cópia editável do título e do contexto. A data antiga podia ser de atendimento ou de lembrete, por isso a usuária informa a data do pedido ao registrar a etapa. Nenhuma migração tenta inferi-la.
- A HERA reutiliza o editor e o PDF do Passaporte, o motor do Care, as leituras confirmadas do Vision e a prévia com consentimento do HERA AI. O acompanhamento funciona com o Ollama desligado.
- A aplicação não atende solicitações oficiais, consulta filas, emite autorizações ou usa credenciais gov.br. Usuárias de gestão e apoio não recebem acesso às jornadas.

## HERA Localiza

Fontes públicas verificadas em 19/12/2026. A [base nacional do CNES no Portal de Dados Abertos do SUS](https://dadosabertos.saude.gov.br/dataset/cnes-cadastro-nacional-de-estabelecimentos-de-saude) disponibiliza arquivos e API. Para eliminar requisições externas durante a busca, usamos o [CSV compactado do Ministério da Saúde](https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/CNES/cnes_estabelecimentos_csv.zip). A data exibida é a do arquivo de 18/12/2026, sem inferir quando cada unidade revisou o cadastro. A [Divisão Territorial Brasileira de 2025 do IBGE](https://geoftp.ibge.gov.br/organizacao_do_territorio/estrutura_territorial/divisao_territorial/2025/) fornece o nome e a UF pelo código municipal sem o dígito verificador. A API de localidades do IBGE oscilou durante a auditoria. A importação usa o arquivo ODS.

Foram lidas 5.571 entradas territoriais, com estabelecimentos elegíveis em 5.517 nas 27 UFs. Há 49.005 números CNES distintos, 49.001 com coordenadas dentro dos limites geográficos verificados. Sorocaba tem 49 registros neste recorte. Não foi possível validar individualmente endereços, turnos, disponibilidade ou precisão das coordenadas.

A seleção exige nome fantasia, município identificado, `CO_MOTIVO_DESAB` vazio e `CO_AMBULATORIAL_SUS=SIM`. Este último filtro pode excluir serviços exclusivamente hospitalares e parte da rede pública. Algumas unidades atendem somente populações específicas. A presença no catálogo não comprova acesso irrestrito, vagas, horário atual ou referência territorial. Uma instituição pode aparecer em várias categorias.

| Filtro | Critério conservador sobre o cadastro | Registros |
| --- | --- | ---: |
| UBS | Tipo 2, centro de saúde ou unidade básica | 41.130 |
| UPA | Tipo 73, pronto atendimento, com a palavra UPA no nome | 738 |
| Hospital | Tipo 5 ou 7, geral ou especializado | 4.999 |
| Maternidade | Hospital com a palavra MATERNIDADE no nome | 390 |
| CAPS | Tipo 70, centro de atenção psicossocial | 2.112 |
| Referência em saúde da mulher | Nome contém, em ordem, CENTRO DE REFERENCIA, SAUDE e MULHER | 30 |

Consulte a [tabela de tipos da RNDS](https://rnds-fhir.saude.gov.br/CodeSystem-BRTipoEstabelecimentoSaude.html). Os filtros por nome são restritivos e podem omitir abreviações. A existência de centro obstétrico não basta para classificar uma maternidade. Mostramos somente as estruturas ou atendimentos marcados na base, além dos campos disponíveis de endereço, bairro, telefone institucional e turno. A fonte não fornece um catálogo completo de procedimentos por unidade.

A busca exige sessão de titular. O navegador recebe o índice de municípios e solicita somente o bloco do código escolhido. A filtragem por categoria, bairro ou nome, a ordenação e as páginas de oito itens são locais. O GPS requer ação e permissão. Há entrada manual de coordenadas e busca por município sem GPS. A distância é aproximada em linha reta pela fórmula de Haversine. As coordenadas pessoais não vão para a API da HERA e saem da tela ao fechar o diálogo. Os favoritos guardam município e CNES por titular. A remoção desativa o vínculo.

O mapa esquemático da página usa projeção equiretangular local, com norte para cima, sem ruas ou serviços de mapas embutidos. Marcadores próximos podem coincidir. A lista mantém todos os resultados. Apenas **Abrir rota no Google Maps** aciona uma [URL de direções](https://developers.google.com/maps/documentation/urls/get-started) com o destino público. O navegador não envia referenciador e a HERA não inclui origem, sintomas, jornada ou coordenadas pessoais. O aplicativo externo pode pedir sua própria permissão.

### Atualização e recursos

O [importador](../scripts/import-cnes.py) usa somente a biblioteca padrão de Python 3 e roda na máquina de manutenção. Python não faz parte do serviço web. Faça a atualização em uma cópia de trabalho, confira o arquivo, revise mudanças nos códigos e nos totais e reconstrua o backend com o catálogo validado. Não troque o arquivo durante a execução, pois o índice fica em memória.

```sh
work=$(mktemp -d)
curl -fLsS https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/CNES/cnes_estabelecimentos_csv.zip -o "$work/cnes.zip"
curl -fLsS https://geoftp.ibge.gov.br/organizacao_do_territorio/estrutura_territorial/divisao_territorial/2025/DTB_2025.zip -o "$work/dtb.zip"
python3 scripts/import-cnes.py "$work/cnes.zip" "$work/dtb.zip"
node --import tsx scripts/check-cnes.mjs
sha256sum "$work/cnes.zip" "$work/dtb.zip" backend/data/cnes.pack
```

O catálogo desta versão ocupa 4.173.416 bytes. O arquivo contém blocos JSON comprimidos individualmente com gzip, um índice JSON e o tamanho do índice em quatro bytes. O maior bloco municipal contém 732 unidades. A API lê por deslocamento e limita a descompressão a 2 MB por bloco. O CSV bruto de 234.401.770 bytes não integra o serviço nem o banco. Não há sincronização agendada. Uma falha da fonte externa não invalida a cópia local. Sem o pacote, o Localiza indica falha e mantém acesso às demais telas. Não houve ensaio de carga na VPS.

## Jornada, privacidade e espera

A migration incremental `202612190007_sus` adiciona um UUID a cada resultado existente e cria `SusJourney`, `SusStep`, `SusChange` e `SusFavorite`. As relações de conta seguem a política de remoção da conta já existente. A API Fastify exige titular e associa o usuário pela sessão. O controle de versão e o histórico são gravados na mesma transação. Uma alteração concorrente exige reabrir o registro. O histórico registra versão, horário e natureza da mudança, sem guardar cópias sucessivas das notas.

- Cada jornada mantém título, especialidade, unidade, notas privadas, próxima ação, lista editável e referências a episódios e resultados confirmados. Vínculos ausentes após exclusão no diário ficam sinalizados. A ordem dos exames pode mudar sem trocar a referência. Cada consulta da API continua limitada à própria conta.
- Registre uma necessidade ou um pedido de consulta, exame, encaminhamento ou retorno. Uma data de agendamento mantém a espera em andamento. Informe a realização para encerrá-la. O lembrete é pessoal, visível no painel e na etapa, sem notificações externas. Em **Após a consulta**, transcreva as orientações recebidas. Os botões de criação abrem etapas vinculadas para revisão. Nenhum texto é gerado como receita.
- Em **Minha espera**, cada pedido vale uma observação, incluindo retornos. Necessidades iniciais não entram. O cálculo usa a diferença de datas civis entre solicitação e atendimento, ou hoje em `America/Sao_Paulo`. O primeiro dia vale zero. O painel mostra pedidos abertos, realizados e maior espera em curso apenas nas jornadas ativas. Finalização e arquivamento preservam registros e permitem reabertura.
- Datas, tipo e vínculo da etapa permitem estudar indicadores futuros. Não há consulta dessas tabelas pelo Insights, ativação de consentimento ou compartilhamento. Qualquer uso futuro deve ter autorização explícita e revogável, com supressão de grupos pequenos e sem exposição de registros individuais.

Veja [rotas e limites](API.md#hera-sus) e [testes](TESTES.md#qa-do-hera-sus).

## Preparação e acesso offline

A jornada envia ao Passaporte somente a seleção de episódios e exames vinculados para conferência. Frequência, dor, duração, impacto, medicamentos, alergias, perguntas e outras informações dependem das escolhas da usuária. Notas da jornada e dados pós-consulta ficam fora do PDF. O resumo do Care pode ser editado. A opção de IA abre a seleção no Care, sem autorizar geração. O modelo recebe apenas os agregados permitidos pelo [HERA AI](HERA_AI.md). Dados adicionais podem ser digitados na revisão do Passaporte.

A solução offline é o PDF baixado por ação explícita. Abra-o no leitor do aparelho sem internet. O arquivo é legível por quem tiver acesso ao dispositivo e não pode ser revogado pela HERA. Em aparelho compartilhado, evite baixar. Após o uso, remova o arquivo e esvazie a lixeira. A aplicação não instala Service Worker, não mantém cópia clínica em armazenamento local e conserva `no-store` nas respostas autenticadas. Consulta e edição na aplicação requerem conexão com a HERA.

## Direitos e programas

Os oito atalhos levam a páginas do Ministério da Saúde, conferidas em 19/12/2026. O acesso é voluntário. Os critérios e a oferta precisam ser consultados nos canais oficiais.

- [Meu SUS Digital](https://www.gov.br/saude/pt-br/composicao/seidigi/meususdigital/perguntas-e-respostas/cidadao/)
- [Dignidade Menstrual](https://www.gov.br/saude/pt-br/composicao/saps/dignidade-menstrual)
- [Farmácia Popular](https://www.gov.br/saude/pt-br/composicao/sectics/farmacia-popular)
- [Saúde da mulher](https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/s/saude-da-mulher)
- [Planejamento reprodutivo](https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/s/saude-da-mulher/saude-sexual-e-reprodutiva/contracepcao)
- [Pré-natal](https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/g/gravidez/pre-natal/pre-natal/)
- [Saúde mental e CAPS](https://www.gov.br/saude/pt-br/composicao/saes/desmad/raps/caps/caps)
- [Atenção básica](https://www.gov.br/saude/pt-br/composicao/saps/atencao-primaria)

### Prazos informativos

Ao registrar um exame ou encaminhamento, a titular pode indicar que existe uma solicitação médica fundamentada de exames para esclarecer a suspeita principal de neoplasia maligna. Em uma etapa de primeiro tratamento, pode informar a data do diagnóstico documentado no laudo patológico. A jornada usa somente essas informações declaradas. O aviso aparece na etapa pendente e em **Minha espera**, após o limite em dias corridos no calendário de São Paulo. A equipe de saúde orienta a usuária sobre seu caso. Os campos são privados e não integram os agregados do Observatório.

Fontes conferidas em 21/12/2026. A [Lei 13.896/2019](https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2019/lei/l13896.htm) prevê até 30 dias para os exames nas condições descritas. A [Lei 12.732/2012](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2012/lei/l12732.htm) prevê até 60 dias a partir do diagnóstico firmado em laudo patológico para o primeiro tratamento, ou prazo menor conforme necessidade terapêutica registrada.

O [Ministério da Saúde](https://www.gov.br/saude/pt-br/canais-de-atendimento/ouvsus) informa os canais da Ouvidoria-Geral do SUS.

### Relato para a Ouvidoria

Uma etapa em espera ou com barreira registrada permite preparar um texto editável. O rascunho usa o tipo de pedido, a especialidade, a unidade, a data, os dias de espera, as barreiras e o prazo informativo quando disponível. A observação privada da etapa só entra na cópia por escolha explícita. As notas gerais da jornada e o diário ficam fora do relato. A HERA monta o texto no navegador e a usuária decide se copia ou envia por um canal oficial. Canais conferidos em 21/12/2026. [OuvSUS e 136](https://www.gov.br/saude/pt-br/canais-de-atendimento/ouvsus) · [Fala.BR](https://falabr.cgu.gov.br/)

### Lembrete no calendário

Etapas pendentes com agendamento ou lembrete pessoal de hoje em diante oferecem **Adicionar ao calendário**. O navegador gera um arquivo `.ics` com horário opcional e alarme configurável, sem envio à API. Sem horário, o evento dura o dia todo e o alarme toca às 9h. O título é sempre "Compromisso de saúde — HERA". Especialidade e unidade só entram por escolha, em caixas desmarcadas por padrão. Nome da etapa e observações ficam fora do arquivo. O calendário do aparelho pode sincronizar o evento com serviços de nuvem. Remarcar uma etapa na HERA não altera um evento já importado.
