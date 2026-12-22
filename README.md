# HERA — Além do Ciclo

![Banner da HERA Além do Ciclo, com a marca de quatro pétalas, a ilustração da aplicação e a frase Saúde feminina em todas as fases da vida](docs/assets/showcase/banner.webp)

**[Abrir a HERA](https://herasaude.duckdns.org/)** · **[Explorar o painel sintético](https://herasaude.duckdns.org/#demo)** · [Documentação técnica](#arquitetura-e-tecnologias) · [Qualidade](qa/README.md) · [Homologação](qa/homologacao/RELATORIO_HOMOLOGACAO.md) · [Repositório](https://github.com/Emilyksori/hera-saude-feminina)

Datas de encaminhamentos, sintomas e exames podem ficar espalhados entre papel, PDFs e aplicativos. A **HERA — Além do Ciclo** reúne esses registros para quem quer acompanhar a saúde entre consultas, organizar a jornada no SUS e escolher o que compartilhar. Quando a espera passa do prazo previsto em lei, a HERA informa o direito e ajuda a preparar o relato para a Ouvidoria.

### Explore em dois minutos

1. **45 segundos · [Agir na jornada SUS](#agir-na-jornada-sus)**. Veja um exame em espera virar aviso de prazo legal, relato para a Ouvidoria e lembrete no calendário.
2. **45 segundos · [Passaporte de Saúde](docs/assets/showcase/passaporte.webp)**. Abra um PDF sintético gerado pela HERA e veja como o recorte escolhido chega à consulta.
3. **30 segundos · [Rede de Apoio](docs/assets/showcase/apoio.webp)**. Veja a tela em que a titular leva um pedido a alguém de confiança e escolhe as permissões do vínculo.

<p align="center">
  <img src="docs/assets/showcase/sus-demonstracao.gif" width="260" alt="Demonstração animada com dados fictícios. A titular registra um exame, vê o aviso de prazo ultrapassado, prepara o relato para a Ouvidoria e abre as opções de lembrete no calendário">
</p>
<p align="center"><sub>Do registro do exame ao relato e ao lembrete, com dados fictícios</sub></p>

O [painel sintético público](https://herasaude.duckdns.org/#demo) abre sem cadastro. Para explorar a rede entre duas contas, use o [laboratório isolado](docs/TESTES.md#abrir-a-demonstração-no-notebook). Use somente dados fictícios em qualquer demonstração.

## Sumário

| Produto e impacto | Engenharia e entrega |
| --- | --- |
| [O problema e a proposta](#o-problema-e-a-proposta) · [Para quem](#para-quem) · [Jornadas](#jornadas-de-saúde) | [Recursos inteligentes](#inteligência-artificial-e-visão-computacional) · [Arquitetura](#arquitetura-e-tecnologias) · [Dados](#modelagem-e-persistência) |
| [Ecossistema](#ecossistema-hera) · [Agir no SUS](#agir-na-jornada-sus) · [Galeria](#galeria-da-aplicação) · [Uma consulta na prática](#uma-consulta-na-prática) | [Privacidade](#segurança-e-privacidade) · [Acessibilidade](#acessibilidade-e-inclusão) · [QA](#engenharia-de-qualidade) · [Homologação](#homologação) |
| [Impacto e sustentabilidade](#impacto-social-e-sustentabilidade) · [Roadmap](#roadmap) | [Infraestrutura](#infraestrutura-e-publicação) · [Instalação](#instalação-e-execução-local) · [Limitações](#limitações-atuais) · [Autoria](#hackathon-e-autoria) · [Referências](#referências) |

## O problema e a proposta

Uma data fica no encaminhamento de papel, o resultado de um exame chega em PDF e as anotações sobre sintomas permanecem no celular. Na consulta seguinte, reconstruir essa sequência pode exigir a recuperação de informações de vários lugares. Sintomas recorrentes, condições crônicas e transições como gestação e pós-parto tornam essa tarefa mais frequente. A orientação sobre serviços e o apoio de alguém de confiança também fazem parte desse percurso.

No SUS, a Atenção Primária é a porta de entrada preferencial e tem papel de coordenar o cuidado. A HERA atua na parte da jornada que a própria pessoa pode organizar. A usuária guarda seus registros e datas, prepara dúvidas e decide quando solicitar apoio. [Ministério da Saúde — Redes de Atenção e Atenção Primária](https://www.gov.br/saude/pt-br/composicao/saps/redes-de-atencao-a-saude/redes-de-atencao-a-saude)

O acesso digital também é desigual. Em 2024, **69,8% das pessoas de 60 anos ou mais usaram a internet** no período de referência da PNAD Contínua TIC. A diferença de acesso orienta escolhas como interface responsiva, textos ajustáveis, modo Essencial e um PDF que pode ser baixado e levado à consulta. [IBGE — PNAD Contínua TIC 2024, p. 29](https://agenciadenoticias.ibge.gov.br/media/com_mediaibge/arquivos/7552c746f69b9cb9b436b44bdce6b60a.pdf#page=29)

A proposta é **registrar com privacidade, revisar no próprio ritmo e compartilhar por escolha**. Diário, Devices e Vision alimentam o histórico. O HERA Care ajuda a revisar o período. O Passaporte reúne o recorte escolhido. A Jornada SUS registra o contexto do atendimento e a Rede de Apoio torna possível pedir ajuda com permissões específicas.

## Para quem

A HERA foi concebida para mulheres com diferentes necessidades de acompanhamento, incluindo quem registra ciclos regulares ou irregulares, acompanha condições crônicas, está na gestação, no pós-parto ou no climatério, ou prefere um diário de saúde geral. A usuária pode mudar de fase e personalizar os atalhos e indicadores do Início. O modo Essencial e as preferências de leitura, toque e movimento ajudam a ajustar a experiência a diferentes idades e níveis de familiaridade digital.

Familiares, amigas, amigos e parceiros podem usar um portal próprio quando convidados. A titular escolhe o vínculo e quais informações e ações ficam disponíveis.

## Jornadas de saúde

As fases são escolhas da usuária. Os registros podem atravessar mudanças de fase sem obrigar ninguém a seguir uma sequência.

| Jornada | O que a usuária encontra |
| --- | --- |
| **Saúde geral e acompanhamento de condições crônicas** | Diário, medições com unidade e origem, histórico, gráficos e seleção de dados para a consulta. Sono, energia, pressão e glicose podem ocupar os atalhos que fizerem sentido para a pessoa. |
| **Saúde menstrual e planejamento pessoal** | Registro de fluxo, sintomas, métodos contraceptivos e intimidade, calendário e estimativas. A janela é uma estimativa de calendário, sem confirmação de ovulação ou indicação de dias seguros. |
| **Gestação** | Semanas estimadas a partir da data informada, conteúdo educativo, caderneta digital, preferências para o plano de parto, tarefas de preparação e registro de contrações. |
| **Pós-parto** | Registros de recuperação, bem-estar, seção opcional de alimentação do bebê, histórico e atalhos para apoio e acompanhamento no SUS. |
| **Climatério e menopausa** | Registro de ondas de calor, sono, sensações e outros sintomas, com histórico e comparação descritiva entre períodos. |

<p align="center">
  <img src="docs/assets/showcase/ciclo.webp" width="225" alt="Calendário e resumo da próxima menstruação estimada na jornada de ciclo">
  <img src="docs/assets/showcase/gestacao.webp" width="225" alt="Tela da Minha gestação com resumo da fase e acesso à caderneta">
  <img src="docs/assets/showcase/pos-parto.webp" width="225" alt="Tela do pós-parto com navegação para recuperação, bem-estar e apoio">
</p>
<p align="center"><sub>Ciclo · Gestação · Pós-parto. Capturas locais com dados fictícios.</sub></p>

<p align="center"><img src="docs/assets/showcase/climaterio.webp" width="225" alt="Jornada Climatério e menopausa com navegação para sintomas, evolução e saúde"></p>

## Ecossistema HERA

### Registro e preparo da consulta

| Módulo | O que resolve e como funciona | Tela |
| --- | --- | --- |
| **Início** | Reúne o próximo passo no SUS, atalhos, registros e indicadores prioritários. A titular escolhe a ordem e a presença de blocos e pode usar o modo Essencial. | [Painel da titular](docs/assets/showcase/inicio.webp) |
| **Ciclo** | Organiza fluxo, calendário, histórico e sintomas. Permite registrar contraceptivo e intimidade em áreas privadas, com indicação explícita dos limites das estimativas. | [Calendário](docs/assets/showcase/ciclo.webp) |
| **HERA Care** | Compara episódios por período, intensidade, frequência, duração e impacto. O mapa corporal mantém uma lista textual das regiões. A preparação da consulta reaproveita apenas o recorte revisado. | [Análises por período](docs/assets/showcase/care.webp) |
| **HERA Feelings** | Usa personagens para ajudar a escolher e nomear sentimentos. O histórico emocional é privado. A titular pode fazer um check-in compartilhado em um fluxo próprio de Apoio. | [Personagens e seleção](docs/assets/showcase/feelings.webp) |
| **HERA Vision** | Abre fotos e PDFs, propõe texto, resultados e unidades e dá à titular controle sobre correções, seleção e confirmação. Exames e documentos ficam disponíveis na linha do tempo. Existe cadastro manual. | [Revisão de exame](docs/assets/showcase/vision.webp) |
| **HERA Devices** | Cadastra aparelhos, aceita medições manuais e sugestões de leitura de visores, além de CSV e parte da exportação do Saúde da Apple. Mostra origem, histórico e gráficos. O vínculo com um aparelho no cadastro não implica sincronização física. | [Indicadores](docs/assets/showcase/devices.webp) |
| **Passaporte de Saúde** | Gera um PDF local com a seleção de sintomas, resultados, medições, documentos ou registros de fase que a titular decide levar. | [PDF sintético gerado](docs/assets/showcase/passaporte.webp) |
| **Meus medicamentos** | Guarda medicamentos informados, horários, retiradas, histórico e referência de receita com documento associado quando disponível. A titular controla a inclusão no Passaporte. | [Formulário de medicamento](docs/assets/showcase/medicamentos.webp) |

### Apoio, navegação no SUS e participação social

| Módulo | O que resolve e como funciona | Tela |
| --- | --- | --- |
| **HERA Support** | Convida pessoas de confiança e organiza pedidos de ajuda, check-ins, tarefas, agenda e momentos. Aceite, escopos e revogação controlam quem recebe cada item. | [Rede da titular](docs/assets/showcase/apoio.webp) · [Guia](docs/HERA_SUPPORT.md) |
| **Portal do acompanhante** | Oferece uma navegação própria com pedidos, orientações e preferências permitidas. Pessoas com vínculos diferentes podem oferecer ajuda sem precisar de acesso ao diário privado. | [Portal](docs/assets/showcase/acompanhante.webp) |
| **HERA Alerta** | O pedido manual registra um aviso entre pessoas vinculadas. O laboratório simula cenários educativos com aceite e rótulo sintético. Atualizações entre sessões usam polling. | [Simulação no laboratório](docs/assets/showcase/alerta.webp) |
| **HERA Bloom** | Conecta declarações de contribuições e ações de cuidado a um jardim virtual com espécies brasileiras, inventário e coleção. Uma declaração registra a informação inserida pela usuária, sem confirmação institucional ou transação financeira. | [Jardim](docs/assets/showcase/bloom.webp) |
| **Jornada SUS e Localiza** | Organiza solicitações, etapas, esperas informadas, retornos e barreiras. A busca usa um recorte de estabelecimentos do CNES e permite consultar referências por município. | [Minha espera](docs/assets/showcase/sus.webp) |
| **HERA Insights e Barreiras** | A titular pode informar dificuldades e autorizar finalidades específicas. O perfil de gestão acessa agregados com regras de supressão. O painel público é uma demonstração independente com dados sintéticos. | [Observatório público](docs/assets/showcase/insights.webp) · [Guia](docs/HERA_INSIGHTS.md) |
| **HERA Experience** | Aplica seis temas, ajustes de leitura e movimento, modo Essencial e atalhos personalizados. O manifesto permite adicionar a aplicação à tela inicial em navegadores compatíveis. | [Temas](docs/assets/showcase/temas.webp) · [Modo Essencial](docs/assets/showcase/essencial.webp) |
| **HERA AI** | Em instalação local configurada, gera rascunhos a partir de uma seleção explícita para resumo e preparação de consulta. O Care apresenta resumos determinísticos na instância publicada. | [Painel para análise e resumo no Care](docs/assets/showcase/ai.webp) |

### Agir na jornada SUS

A jornada também ajuda a titular a agir quando a espera se prolonga. Os recursos abaixo usam somente as datas e escolhas que ela informa. A HERA não deduz suspeitas, não classifica risco e não envia relatos ou lembretes a terceiros.

| Recurso | O que resolve e como funciona | Tela |
| --- | --- | --- |
| **Prazos legais no SUS** | Mostra um aviso informativo na etapa e em **Minha espera** quando a espera informada passa do prazo previsto em lei. São 30 dias para exames, quando a titular indica que o pedido médico fundamentado traz suspeita principal de câncer, e 60 dias para o primeiro tratamento, a partir da data do laudo. O aviso traz o link da lei e indica a UBS, a Ouvidoria do SUS (136) e a Defensoria Pública. | [Aviso na etapa](docs/assets/showcase/sus-prazos.webp) |
| **Relato para a Ouvidoria** | Reúne tipo de pedido, especialidade, unidade, data do pedido, dias de espera, barreiras e prazo aplicável em um texto editável. A observação privada só entra por escolha. A titular revisa, copia e decide se usa o Disque Saúde 136 ou o Fala.BR. | [Relato editável](docs/assets/showcase/sus-ouvidoria.webp) |
| **Lembrete no calendário** | Gera no navegador um arquivo `.ics` para uma data de agendamento ou lembrete pessoal, com horário opcional e alarme configurável. O título é genérico, e especialidade e unidade só entram por escolha. | [Opções do lembrete](docs/assets/showcase/sus-calendario.webp) |
| **Registro de etapa simplificado** | Destaca a data do pedido e o lembrete pessoal. Agendamento, realização e encerramento ficam em uma seção que abre quando necessário. | [Guia](docs/HERA_SUS.md) |
| **Farmácia Popular por município** | Consulta endereços de farmácias participantes por estado, município e bairro. A lista do Ministério da Saúde, de 30/11/2026, reúne 27.695 registros nas 27 unidades federativas. | [Guia](docs/HERA_BLOOM.md) |

## Galeria da aplicação

**Primeiro acesso e rotina.** As telas desta galeria foram capturadas na aplicação em ambiente local, com dados fictícios. As capturas móveis usam o mesmo enquadramento de 390 × 844 px e alternam entre os temas Amora e Pérola.

<p align="center">
  <img src="docs/assets/showcase/boas-vindas.webp" width="225" alt="Tela pública de boas-vindas com aviso de dados fictícios e botões Criar minha conta e Já tenho uma conta">
  <img src="docs/assets/showcase/login.webp" width="225" alt="Tela de login da HERA em um navegador móvel">
  <img src="docs/assets/showcase/cadastro.webp" width="225" alt="Formulário de cadastro da titular durante um teste com dados sintéticos">
</p>
<p align="center"><sub>Boas-vindas · Login · Cadastro</sub></p>

<p align="center">
  <img src="docs/assets/showcase/inicio.webp" width="225" alt="Início da titular no celular, com próximo compromisso e atalho para Jornada SUS">
  <img src="docs/assets/showcase/perfil.webp" width="225" alt="Perfil e configurações de uma titular fictícia">
  <img src="docs/assets/showcase/essencial.webp" width="225" alt="Início da titular em modo Essencial com texto ampliado">
</p>
<p align="center"><sub>Início · Perfil · Modo Essencial</sub></p>

**Da espera à ação.** O aviso de prazo, o relato para a Ouvidoria e o lembrete de calendário partem da mesma etapa. As capturas usam uma jornada fictícia.

<p align="center">
  <img src="docs/assets/showcase/sus-prazos.webp" width="225" alt="Etapa de exame fictícia na linha do tempo com o aviso Prazo informado ultrapassado, link da lei e canais de orientação">
  <img src="docs/assets/showcase/sus-ouvidoria.webp" width="225" alt="Relato editável para a Ouvidoria com dados fictícios e botão Copiar texto">
  <img src="docs/assets/showcase/sus-calendario.webp" width="225" alt="Opções do lembrete de calendário com data, horário, alarme e inclusão opcional de especialidade e unidade">
</p>
<p align="center"><sub>Prazos legais · Relato para a Ouvidoria · Lembrete no calendário</sub></p>

<details>
<summary>Ver exames, dispositivos, portal do acompanhante, Bloom e Insights</summary>

**Informações para decidir o que compartilhar.** Medições mantêm unidade e origem. O resultado extraído de um exame passa por revisão. A pessoa acompanhante usa uma tela própria.

<p align="center">
  <img src="docs/assets/showcase/devices.webp" width="225" alt="Central de dispositivos com cadastro, leitura de visor e importação de medições">
  <img src="docs/assets/showcase/vision.webp" width="225" alt="Formulário de revisão de um exame com campos editáveis">
  <img src="docs/assets/showcase/acompanhante.webp" width="225" alt="Início do portal do acompanhante em uma conta sintética">
</p>
<p align="center"><sub>Devices · Vision · Portal do acompanhante</sub></p>

**Cuidado e participação.** A galeria reúne a espera informada no SUS, o jardim virtual e o Observatório. O painel Insights usa o modo de demonstração com a origem sintética indicada na interface.

<p align="center">
  <img src="docs/assets/showcase/sus.webp" width="225" alt="Minha espera, com cartões de etapas e dias informados em uma jornada SUS fictícia">
  <img src="docs/assets/showcase/bloom.webp" width="225" alt="Jardim Bloom com vegetação brasileira em uma conta de laboratório">
  <img src="docs/assets/showcase/insights.webp" width="225" alt="Painel público de indicadores identificado como ambiente de demonstração com dados sintéticos">
</p>
<p align="center"><sub>Jornada SUS · Bloom · HERA Insights</sub></p>

</details>

<details>
<summary>Ver personagens, mapa corporal e preferências</summary>

![Galeria dos personagens de HERA Feelings, com rótulos e opções de seleção](docs/assets/showcase/feelings.webp)

<p align="center">
  <img src="docs/assets/showcase/mapa-corporal.webp" width="225" alt="Mapa corporal para selecionar regiões em um formulário de sintomas">
  <img src="docs/assets/showcase/temas.webp" width="225" alt="Seletor de temas da HERA com Pérola selecionado">
</p>

</details>

<details>
<summary>Ver Care, solicitações de apoio e alerta simulado</summary>

<p align="center">
  <img src="docs/assets/showcase/care.webp" width="225" alt="Resumo do HERA Care com filtros por período e indicadores de episódios">
  <img src="docs/assets/showcase/apoio.webp" width="225" alt="Rede de Apoio da titular com ações de convite, pedidos e tarefas">
  <img src="docs/assets/showcase/alerta.webp" width="225" alt="HERA Alerta com aviso de simulação para ambiente de treinamento">
</p>
<p align="center"><sub>Care · Rede de Apoio · Treinamento de alerta no laboratório</sub></p>

</details>

## Uma consulta na prática

**Situação ilustrativa.** Lia, uma personagem fictícia, quer conversar com a equipe da UBS sobre sintomas que se repetem. No diário, ela anota quando ocorrem, a intensidade e a região do corpo. Registra também algumas medições com unidade e adiciona um exame fictício. O Vision sugere os campos e Lia confere cada um antes de salvar.

Perto da consulta, ela revisa um período no Care e associa os registros à etapa da sua Jornada SUS. Pede ajuda para o deslocamento a uma pessoa de confiança e autoriza somente as informações necessárias para esse pedido. Por fim, baixa um Passaporte com os itens escolhidos para conversar com a equipe de saúde. As anotações particulares continuam na conta.

[Ver a página do Passaporte gerada em homologação](docs/assets/showcase/passaporte.webp)

## Impacto social e sustentabilidade

O impacto pretendido é facilitar o preparo para consultas, a continuidade do registro pessoal e a comunicação entre titular, profissionais e pessoas de apoio. Na Jornada SUS, o registro de barreiras dá nome a dificuldades como deslocamento e falta de informação. No Bloom, a relação entre contribuições declaradas, dignidade menstrual e biodiversidade brasileira cria uma oportunidade de conversa sobre questões sociais. O Programa Dignidade Menstrual é uma iniciativa pública independente da HERA. [Ministério da Saúde — Dignidade Menstrual](https://www.gov.br/saude/pt-br/composicao/saps/dignidade-menstrual/dignidade-menstrual/)

A proposta dialoga com **ODS 3**, saúde e bem-estar, **ODS 5**, igualdade de gênero, e **ODS 10**, redução das desigualdades. Essa relação expressa a intenção do projeto. Ainda não há evidência de efeito sobre filas, resultados clínicos ou número de pessoas beneficiadas. [Nações Unidas — Agenda 2030](https://brasil.un.org/sites/default/files/2020-09/agenda2030-pt-br.pdf)

Para continuidade operacional, são possibilidades futuras a manutenção das funções essenciais gratuitas, apoio de organizações, programas de impacto social e contribuições voluntárias para sustentar o projeto. A viabilidade dessas opções depende de avaliação de custos, governança e privacidade. O cadastro de contribuições do Bloom é distinto de captação financeira.

## Inteligência artificial e visão computacional

- **Visão e OCR no navegador.** Tesseract.js usa modelos em português e inglês. O PDF.js lê texto e renderiza páginas, inclusive para OCR quando necessário. A interface oferece tratamento de imagem e extração de candidatos como nomes, valores e unidades. A titular confere o conteúdo e decide o que guardar.
- **Regras determinísticas no Care e nos indicadores.** Filtros, comparações, supressão estatística e preparação por regras usam lógica explícita. O mesmo fluxo continua disponível com a geração de texto desligada.
- **Geração de texto local, opcional e experimental.** O adaptador do HERA AI usa Qwen3 4B via Ollama, quando configurado em ambiente local. A titular autoriza a seleção antes da geração. O backend valida a saída estruturada e pode manter o resumo por regras quando a saída é inválida ou o modelo está indisponível. A VPS publicada usa o Care sem inferência do Ollama.
- **Simulação.** O laboratório de alertas e a demonstração pública usam dados sintéticos. Seus resultados servem a treinamento ou exploração da interface.

```mermaid
flowchart LR
    Arquivo["Imagem ou PDF"] --> Leitura["Texto do PDF ou OCR no navegador"]
    Leitura --> Campos["Sugestões de campos e unidades"]
    Campos --> Revisao["Revisão e seleção pela titular"]
    Revisao -->|Confirmação| API["API e histórico privado"]
    API --> Selecao["Seleção para o Passaporte"]
```

O reconhecimento pode errar ou omitir valores conforme laudo, iluminação e navegador, por isso a revisão da titular é obrigatória. [HERA Vision](docs/HERA_VISION.md) · [OCR de visores](docs/HERA_VISION_DEVICES.md) · [HERA AI](docs/HERA_AI.md) · [Resultados observados](docs/ARQUITETURA.md#resultados-observados-no-ocr)

## Arquitetura e tecnologias

O frontend usa scripts clássicos carregados na ordem de `public/index.html`. A interface e a API compartilham a origem no navegador. O servidor da interface encaminha `/api/` ao Fastify, onde validação, autorização e regras de negócio antecedem a persistência. Na VPS, o Caddy administra o HTTPS e o PostgreSQL fica em rede interna. O navegador executa OCR e monta exportações. O observatório público carrega agregados sintéticos estáticos.

```mermaid
flowchart LR
    Pessoa["Titular ou acompanhante"]
    subgraph VPS["HostGator VPS · Docker Compose"]
        Caddy["Caddy · HTTPS"]
        Web["Servidor da interface · 3000"]
        API["Fastify · validação, sessão e regras · 4000"]
        DB[("PostgreSQL 17")]
        Demo["Agregados sintéticos estáticos"]
        Caddy --> Web
        Web -->|/api/| API
        API -->|Prisma| DB
        Web --- Demo
    end
    Pessoa -->|HTTPS| Caddy
```

| Camada | Principais tecnologias |
| --- | --- |
| Interface | HTML, CSS, JavaScript, Canvas e manifesto PWA |
| API e dados | Node.js 24, TypeScript, Fastify, Zod, Prisma e PostgreSQL 17 |
| Processamento no navegador | Tesseract.js e PDF.js |
| Qualidade | Node Test Runner, Vitest, Cypress, Playwright e axe-core |
| Infraestrutura | Docker Compose e Caddy 2 |

[Arquitetura detalhada e versões](docs/ARQUITETURA.md) · [Contrato da API](docs/API.md) · [Dependências fixadas](package-lock.json) · [Guia de produção](docs/DEPLOY_PRODUCAO.md)

## Modelagem e persistência

O banco organiza conta e consentimentos, histórico de saúde, Jornada SUS, medições e vínculos de apoio. As relações e constraints do PostgreSQL preservam integridade. Revisões no servidor tratam edições concorrentes. As **12 migrations versionadas** aplicadas na VPS coincidiram com a candidata por nome e checksum. As datas de acompanhamento usam `America/Sao_Paulo`.

[Entidades e relações](docs/ARQUITETURA.md#entidades-e-relações) · [Schema Prisma](backend/prisma/schema.prisma) · [Migrations](backend/prisma/migrations)

## Segurança e privacidade

- **Sessão e isolamento.** Senhas usam Argon2. A API valida a sessão, o papel e a titularidade dos registros. Na VPS, o cookie de sessão observado usa `Secure`, `HttpOnly` e `SameSite=Strict`. As escritas exigem origem compatível e a API aplica validação de entrada.
- **Compartilhamento seletivo.** A autorização se aplica por vínculo e escopo. A titular pode revogá-la. A gestão lê agregados autorizados, com supressão de grupos pequenos e complementos conforme a metodologia.
- **Minimização.** A revisão de OCR ocorre no navegador e o Passaporte contém a seleção da titular. A API usa `no-store` nas respostas verificadas de acesso privado. Segredos operacionais ficam fora da árvore pública.
- **Recuperação.** O backup privado da VPS passou por checksum e leitura integral. Um ensaio separado de QA restaurou somente dados sintéticos.

Esses controles foram verificados por amostragem e testes de integração. A publicação é de demonstração sintética. As credenciais reutilizadas das duas contas demonstrativas foram substituídas, e as sessões e os tokens anteriores foram revogados. A demonstração pública recomendada abre sem cadastro. [Privacidade da rede](docs/PRIVACIDADE_REDE_APOIO.md) · [Metodologia dos indicadores](docs/METODOLOGIA_INDICADORES.md)

## Acessibilidade e inclusão

O modo Essencial prioriza as ações de uso frequente. A interface oferece ajuste de tamanho de texto e toque, preferência de movimento, foco visível, rótulos e alternativas textuais em ações como a seleção no mapa corporal. As paletas selecionáveis são **Eclipse, Amora, Aurora, Pérola, Íris e Terracota**. O layout inclui adaptações para telas de 360 e 390 px.

Na rodada de QA, o axe não apontou ocorrências nas regras executadas em **18 superfícies**. O cenário Experience cobriu combinações de telas e larguras, seis temas, teclado e movimento reduzido. A homologação havia medido **1,01:1** em dois textos do cartão destacado do Insights público. A correção foi publicada e, em nova medição no domínio em 21/12/2026, o contraste ficou entre **5,18:1 e 12,96:1** nos seis temas, acima da referência de **4,5:1**. Instalação, uso de leitor de tela e câmera em aparelho físico ainda precisam de avaliação humana. [Acessibilidade do projeto](docs/ACESSIBILIDADE.md) · [WCAG 2.2 — contraste mínimo](https://www.w3.org/TR/WCAG22/#contrast-minimum)

## Engenharia de qualidade

A estratégia prioriza autorização, consentimento, isolamento, persistência e revisão humana do OCR. Combina testes de regras, integração Fastify/Prisma com PostgreSQL real isolado, Cypress para jornadas, Playwright para cenários complementares, auditoria de acessibilidade automatizada e ensaio de recuperação.

**Regressão automatizada da versão atual**, commit `3096192`, em 21/12/2026, com bancos isolados e dados sintéticos.

| Suíte | Resultado |
| --- | ---: |
| Regras, servidor, arquivos e calendário | **132 aprovados** |
| Integração com PostgreSQL 17 | **102 aprovados** |
| Navegador, 10 arquivos Cypress | **38 aprovados** |
| Build, lint e typecheck | **Aprovados** |

Na primeira execução paralela dos testes de navegador, quatro arquivos falharam por limite de cadastros por minuto e por tempo de espera. Todos passaram ao repetir com menos paralelismo.

A última **rodada formal de QA**, no commit `9ba1ace`, terminou com Quality Gate **reprovado**, e uma nova rodada formal ainda não foi realizada. A regressão acima não substitui esse parecer. Dos dois defeitos confirmados, o rótulo da fase na navegação foi corrigido e o endereço oficial passou a ser o domínio DuckDNS.

<details>
<summary>Ver os números da rodada formal no commit 9ba1ace</summary>

| Indicador | Execução de QA em 21/12/2026 |
| --- | ---: |
| Requisitos mapeados | **52** |
| Casos planejados | **51** e 1 não aplicável |
| Casos com veredito | **43** · 41 PASS e 2 FAIL |
| Bloqueados / não executados | **3 / 5** |
| Cobertura funcional observada | **43/51 · 84,3%** |
| Casos com automação | **41/44 elegíveis · 93,2%** |
| Suíte principal / integrações aprovadas | **126 / 102** |
| Cobertura de código | Não medida |
| Defeitos confirmados na rodada de QA | **2** |
| Correções de produto confirmadas na rodada | Nenhuma |
| Quality Gate da rodada | **REJECTED** |

A rodada avaliou o commit `9ba1acedfce396fa1b67d71844ea6d7c10b4ba7a`. O Gate original reprovou o smoke no hostname então solicitado, `herasaude.tech`. A homologação posterior confirmou a URL DuckDNS e fez novos retestes, mantendo um parecer independente. Os números de casos e de testes automatizados têm granularidades diferentes.

![Dashboard da execução de QA com a cobertura dos requisitos, os casos executados e o estado do Quality Gate](docs/assets/showcase/quality-dashboard.webp)

</details>

[Plano baseado em riscos](qa/planejamento/PLANO_DE_TESTES.md) · [Rastreabilidade](qa/requisitos/MATRIZ_DE_RASTREABILIDADE.csv) · [Casos](qa/casos-de-teste/CASOS_DE_TESTE.md) · [Execução](qa/relatorios/RELATORIO_EXECUCAO.md) · [Índice de evidências](qa/relatorios/EVIDENCIAS.md) · [Defeitos](qa/defeitos/DEFECT_LOG.md) · [Quality Gate](qa/planejamento/QUALITY_GATE.md) · [Quality Dashboard](qa/README.md#resultados-e-apresentação)

## Homologação

A candidata **1.0.0**, commit `9ba1acedfce396fa1b67d71844ea6d7c10b4ba7a`, foi comparada à release publicada `e9d4e09dffa1b8df35f24cb1907d3298b9018512`. Os caminhos de execução e os **58 ativos conferidos por hash** coincidiram. Na aceitação, houve **17 jornadas planejadas, 13 aprovadas, 3 reprovadas e 1 bloqueada**.

**Desde então.** As correções de contraste, navegação por fase e texto do PDF foram publicadas, junto com os recursos de [Agir na jornada SUS](#agir-na-jornada-sus). A aprovação final depende de uma nova rodada de aceitação.

**Situação da candidata.** A URL DuckDNS, os fluxos principais em isolamento e a amostra de OCR publicada passaram nas verificações anteriores. A homologação original e os retestes estão no relatório vinculado abaixo. Os pontos que ainda aguardam validação ou publicação estão em [Limitações atuais](#limitações-atuais).

[Matriz de aceitação](qa/homologacao/TESTES_DE_ACEITACAO.csv) · [Relatório](qa/homologacao/RELATORIO_HOMOLOGACAO.md) · [Termo](qa/homologacao/TERMO_DE_HOMOLOGACAO.md)

## Infraestrutura e publicação

A HERA está publicada em **VPS HostGator com Ubuntu**. O Docker Compose executa Caddy, interface, API e PostgreSQL. Apenas o proxy recebe tráfego web público. Certificados e dados do PostgreSQL usam volumes persistentes.

O procedimento documentado usa imagens versionadas, manifesto com checksums, backup consistente e migrations aplicadas pelo Prisma. Na homologação, os contêineres estavam operacionais e o backup anterior foi verificado sem restauração na VPS. [Guia de operação, backup e reversão](docs/DEPLOY_PRODUCAO.md)

## Instalação e execução local

**Pré-requisitos.** Git, Node.js 24 e npm. Para a opção em contêiner, instale Docker com Compose. Fora do Docker, use PostgreSQL 17.

```sh
git clone https://github.com/Emilyksori/hera-saude-feminina.git
cd hera-saude-feminina
npm ci
npm run setup
npm run build
```

O setup usa [`.env.example`](.env.example) para criar `.env` local. Se o arquivo já existir, ele é preservado. Mantenha valores reais fora do Git e confira `APP_ORIGIN` antes de iniciar.

**Com Docker Compose**, execute `docker compose up -d --build --wait`. A composição padrão de desenvolvimento executa o PostgreSQL na rede interna e aplica as migrations na inicialização da API. Use `docker compose ps` para conferir os serviços e `docker compose stop` para encerrar.

**Com PostgreSQL local**, configure `DATABASE_URL` para um banco exclusivo da HERA. Confirme o destino antes de aplicar as migrations.

```sh
npm run migrate
npm run dev
```

A aplicação usa [localhost:3000](http://localhost:3000/) e encaminha `/api/` à porta local 4000. Consulte o [Swagger local](http://localhost:3000/api/docs/) com a aplicação de desenvolvimento em execução.

**Testes e demonstração local.** Para a suíte principal, execute `npm test`, `npm run lint` e `npm run typecheck`. Integrações e Cypress devem usar banco descartável com dados sintéticos. O seed `npm run seed:demo` exige `HERA_TEST=1`, ambiente fora de produção e banco local isolado `hera_experience_test`. Aplique as migrations nesse banco antes do seed. O guia de testes documenta as portas, a preparação, o modo demo e as verificações de persistência. [Executar as suítes e preparar o ambiente](docs/TESTES.md)

### Estrutura do repositório

```text
public/           Interface, fontes, ilustrações e OCR local
backend/src/      API e regras de negócio
backend/prisma/   Schema e migrations
backend/tests/    Testes unitários e de integração
cypress/          Fluxos automatizados de navegador
qa/               Planejamento, fixtures, rastreabilidade e homologação
docs/             Guias técnicos e galeria da apresentação
scripts/          Desenvolvimento, validações e demonstração local
deploy/           Caddy, validação e empacotamento de release
infrastructure/   Inicialização do PostgreSQL
```

## Limitações atuais

- **Uso em saúde.** A HERA não substitui avaliação, diagnóstico, tratamento ou atendimento médico profissional. As estimativas menstruais não são método contraceptivo. Pedidos de ajuda e alertas de treinamento não acionam serviços de emergência.
- **SUS.** O catálogo tem cobertura parcial e deve ser confirmado com a rede municipal. A HERA organiza a jornada informada pela usuária, sem acesso oficial a filas, agendamentos ou prontuários.
- **OCR e Devices.** Há variações conforme imagem, texto e navegador. Revise as sugestões ou digite os dados. A importação do Saúde da Apple cobre um subconjunto de arquivos. Não há sincronização automática com aparelhos.
- **PWA e notificações.** A conta depende de conexão. O manifesto permite instalação compatível, sem service worker de cache offline nesta versão. Atualizações de apoio usam polling. Recuperação por e-mail requer SMTP configurado.
- **Release.** O endereço para a banca é [herasaude.duckdns.org](https://herasaude.duckdns.org/). O painel sintético funciona sem cadastro. A demonstração autenticada da Rede de Apoio está disponível no laboratório isolado. A aprovação final da candidata ainda não foi registrada.
- **Prazos, Ouvidoria e calendário.** Os avisos dependem dos registros da titular, e a equipe de saúde orienta sobre a aplicação ao caso. A HERA não protocola manifestações nem atualiza eventos já importados. O calendário do aparelho pode sincronizar o evento com serviços de nuvem. A abertura do arquivo `.ics` no iPhone aguarda verificação manual.
- **Farmácia Popular.** A lista é uma cópia com data fixa. Confirme atendimento e disponibilidade antes da visita.

## Roadmap

| Estado | Direção |
| --- | --- |
| **Implementado** | Jornadas e histórico, Vision com revisão, Devices com importação, Passaporte, Support, Bloom e Insights sintético e por gestão autorizada. Na Jornada SUS, prazos legais informativos, relato para a Ouvidoria, lembrete por arquivo de calendário e consulta do Farmácia Popular por município. |
| **Em evolução** | Calendário educativo de rastreamento e checklist de pré-natal com regras conferidas em fontes oficiais, robustez do OCR, validação em aparelhos físicos, demonstração segregada e nova rodada formal de QA. |
| **Futuro em avaliação** | Notificações Web Push, estudos de usabilidade com usuárias e profissionais, conteúdos educativos ampliados, opções de acessibilidade por voz e integração autorizada com dispositivos ou sistemas de saúde. A expansão depende de avaliação técnica, de privacidade e de viabilidade. |

## Hackathon e autoria

A HERA foi desenvolvida individualmente para o **Hackathon Tech Girls**, com o tema **Saúde Pública no Brasil**. A entrega reúne a aplicação web hospedada na HostGator VPS, o código, a documentação de engenharia e este README como apresentação para avaliação. [Anúncio da Tech Girls](https://pt.linkedin.com/posts/bytech-girls_lan%C3%A7amos-o-primeiro-hackathon-tech-girls-activity-7536480735306719232-WuCW)

**Emily Kaori Uehara Soares** é graduanda em Engenharia da Computação pela FACENS, com atuação em Quality Assurance e experiência em desenvolvimento, automação de testes, inteligência artificial e visão computacional. Sua contribuição abrangeu pesquisa, concepção, identidade visual, arquitetura, frontend, backend, banco, OCR e IA, qualidade, infraestrutura, deploy e documentação. Ferramentas de assistência apoiaram o desenvolvimento e a revisão. A autoria e a responsabilidade pelas decisões do projeto são individuais. [GitHub da autora](https://github.com/Emilyksori)

## Referências

- **Saúde pública e inclusão digital.** [Ministério da Saúde — Atenção Primária e Redes de Atenção](https://www.gov.br/saude/pt-br/composicao/saps/redes-de-atencao-a-saude/redes-de-atencao-a-saude) · [Dignidade Menstrual](https://www.gov.br/saude/pt-br/composicao/saps/dignidade-menstrual/dignidade-menstrual/) · [IBGE — PNAD Contínua TIC 2024](https://agenciadenoticias.ibge.gov.br/media/com_mediaibge/arquivos/7552c746f69b9cb9b436b44bdce6b60a.pdf#page=29)
- **Direitos e canais no SUS.** [Lei 13.896/2019](https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2019/lei/l13896.htm) · [Lei 12.732/2012](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2012/lei/l12732.htm) · [Ouvidoria-Geral do SUS](https://www.gov.br/saude/pt-br/canais-de-atendimento/ouvsus) · [Fala.BR](https://falabr.cgu.gov.br/) · [Farmácias participantes do Farmácia Popular](https://www.gov.br/saude/pt-br/composicao/sectics/farmacia-popular/publicacoes/farmacias-participante-do-programa-farmacia-popular/view)
- **Dados públicos e sustentabilidade.** [CNES — Portal de Dados Abertos do SUS](https://dadosabertos.saude.gov.br/dataset/cnes-cadastro-nacional-de-estabelecimentos-de-saude) · [Nações Unidas — Agenda 2030](https://brasil.un.org/sites/default/files/2020-09/agenda2030-pt-br.pdf)
- **Engenharia.** [WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [ISO/IEC 25010](https://www.iso.org/standard/78176.html) · [OWASP API Security](https://api-security.owasp.org/) · [Princípios de proteção de dados da LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) · [Licenças dos componentes de OCR](public/ocr/) · [Direção visual e recursos locais](DESIGN.md)

---

**Cuidar da saúde feminina começa por reconhecer a história de cada mulher, em todas as fases da vida.** [Abrir a HERA](https://herasaude.duckdns.org/)
