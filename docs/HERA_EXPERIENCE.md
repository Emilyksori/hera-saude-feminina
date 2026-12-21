# HERA Experience

As boas-vindas, o login e o cadastro compartilham o painel ilustrado à esquerda e as ações ou o formulário à direita no desktop. Na abertura, a marca HERA aparece enquanto a sessão é verificada. Nas mudanças de tela, o painel de conteúdo acompanha a direção de avanço ou retorno. Em telas pequenas, a imagem fica acima dos controles. A ilustração acompanha de leve o mouse dentro de seu painel e volta ao centro quando o cursor sai. O cadastro tem passos com rótulo, progresso e revisão de consentimentos. O consentimento do Insights começa desmarcado.

A barra da titular segue a Etapa 12. As opções são **Início**, a fase atual (**Ciclo**, por exemplo), **SUS**, **Exames** e **Bloom**. **Apoio**, a engrenagem de configurações e o avatar ficam no topo. No celular, as cinco abas principais ficam na barra inferior. A acompanhante usa a barra inferior com **Hoje**, **Pedidos**, **Carinho**, **Guia** e **Perfil**, além de **Avisos** e **Sair** no topo.

O Início começa com a saudação e **Registrar sintomas**. A seguir vêm Passaporte de saúde, resumo da fase e atalhos para unidade do SUS, dispositivos, diário, registros, apoio e perfil. Os resumos do diário, lembretes, registros recentes e medições ficam no mesmo painel.

**Escolha suas cores** reúne as quatro paletas da Etapa 12, com acesso à galeria completa e aos controles de acessibilidade. O modo Essencial mantém a ordem das seções, amplia os controles e reduz os efeitos. As preferências pertencem à conta e usam o campo opcional `preferences.settings.experience`.

O formulário de sintomas inclui intensidade numérica e visual, frequência e um mapa original com vistas frontal e posterior. A lista textual seleciona as mesmas regiões. A migration `202612200012_symptom_location` inclui dois campos opcionais no episódio, preservando registros anteriores. A seleção é parte do diário privado e segue a sessão, a propriedade e o controle de versão do diário. Care continua usando seus campos habituais, e o Passaporte continua exigindo a revisão da seleção.

- [Design system](DESIGN_SYSTEM.md)
- [Acessibilidade](ACESSIBILIDADE.md)
- [HERA Feelings](HERA_FEELINGS.md)
- [Instalação como PWA](PWA.md)
- [Roteiro de QA](TESTES.md#etapa-13)

## Revisão incremental

O Início mantém a estrutura de HERA Devices. Em **Personalizar meu início**, a titular escolhe e ordena atalhos e ajusta a presença da seleção rápida de sentimentos e dos indicadores. **Registrar** abre ações complementares e conserva a aba ativa. O Essencial traz quatro ações antes dos resumos. O [sistema de movimento](MOTION_DESIGN.md) descreve as transições, o histórico e a adaptação de intensidade.

**Ajuda nesta tela** fica no rodapé das telas privadas. A lista abre pelos assuntos da área atual, como pressão e glicose em Dispositivos. Cada tutorial tem uma instrução por etapa, indicação de progresso e ações de avançar, voltar, reiniciar e sair. Seguir um tutorial mantém a usuária no contexto de onde abriu a ajuda e não preenche nem salva dados.

## Fases da vida e medicamentos

Gestação, pós-parto e climatério têm navegação própria e registros editáveis por data. A gestação inclui caderneta, plano de parto e cronômetro de contrações. O pós-parto reúne recuperação, bem-estar e alimentação opcional. O climatério compara registros de dois períodos de 30 dias. Os campos são opcionais no contrato e as anotações anteriores continuam no diário. [Caderneta Brasileira da Gestante](https://www.gov.br/saude/pt-br/assuntos/saude-de-a-z/s/saude-da-mulher/publicacoes/caderneta-brasileira-da-gestante.pdf/view) · [Saúde Materna](https://www.gov.br/saude/pt-br/assuntos/saude-de-a-z/s/saude-da-mulher/saude-materna) · [Menopausa e climatério](https://bvsms.saude.gov.br/menopausa-e-climaterio/)

**Meus medicamentos** guarda cadastro, horários, retiradas, histórico e arquivamento reversível. A titular pode informar a referência da receita ou associar um documento do Vision. Os lembretes incluem retiradas vencidas ou nos próximos sete dias. A inclusão no Passaporte é individual.
