# Privacidade da rede de apoio

## Como a autorização é decidida

A API exige sessão válida. Um convite sem aceite ou um vínculo sem confirmação não libera conteúdo. A cada consulta e resposta, o servidor confere o papel, a titular, o vínculo, a geração, o estado, os prazos, o item e a entrega individual. Cada envio guarda os escopos daquela ocasião. A projeção usa sua interseção com as permissões atuais. Remover uma autorização reduz também as entregas antigas. Reativá-la sozinha não reabre o campo retirado. Uma edição reenviada constitui nova autorização.

A pausa bloqueia leituras e respostas e encerra a sessão demonstrativa. Retomar pode tornar visíveis novamente os envios válidos. A revogação incrementa a geração do vínculo, impedindo que um novo convite reabra entregas antigas. **Revogar todos** encerra também os códigos pendentes emitidos pela titular. Os fluxos de apoio pontual por e-mail e de HERA Connect não se sobrepõem no mesmo par.

## Matriz dos escopos de HERA Connect

Tudo começa desligado. Cada linha pressupõe vínculo válido e escolha do destinatário. O tipo de relação não concede autorização.

| Escopo | Conteúdo acessível |
| --- | --- |
| `mood` | Emoções e texto de sentimento do check-in enviado |
| `needs` | Necessidades e texto de pedido do check-in enviado |
| `requests` | Pedidos revisados e a resposta da própria pessoa |
| `tasks` | Tarefa delegada a uma responsável |
| `calendar` | Compromisso pessoal compartilhado |
| `visits` + `calendar` | Compromisso vinculado à etapa SUS e alterações da sua data |
| `results` | Resultado selecionado, unidade, origem e data, sem anexo ou texto integral |
| `preferences` | Preferência individual enviada |
| `wishes` | Desejo, foto e link opcionais. Reserva oculta da titular |
| `moments` | Bilhete para a pessoa escolhida, disponível no horário configurado |
| `period`, `phase`, `pregnancy` | Cada um permite apenas texto que a titular decidiu enviar nessa categoria |
| `sleep`, `energy`, `heart`, `pressure`, `glucose`, `other` | Registro manual selecionado do tipo correspondente. Não há cálculo de energia |
| `alerts` | Receber simulações após o aceite de ambas as contas. O valor e o cenário exigem também `glucose` |
| `help` | Pedido manual de assistência sem medições, ficha ou localização |
| `profile` | Habilita a ficha informada pela titular e exige opções adicionais abaixo |
| `preferred`, `age`, `contacts` | Nome preferido, idade e contatos, cada um independente |
| `allergies`, `conditions`, `medication`, `insulin`, `pregnant` | Campos independentes da ficha. Gestação na ficha é separada do relato de gestação |
| `details`, `plan` | Observações e plano informado pela titular |
| `latest` | Exige ficha, opção de incluir medições e autorização de cada indicador. Inclui futuros registros manuais enquanto válida |

Relações sexuais, contracepção, fertilidade, diário íntimo, notas, documentos originais e respostas de Barreiras não integram a projeção. A integração SUS usa o identificador da etapa só internamente. Revise textos, descrição de fotos, preços e URLs antes de enviar. Campos livres e resultados selecionados podem conter informações que a própria pessoa digitou ou escolheu, inclusive um resultado histórico de glicose via `results`. A revogação de `glucose` não edita uma mensagem ou exame explicitamente compartilhado por outro caminho. Encerre também esses envios quando necessário.

## Limites, rastros e segurança

- O link usa fragmento opaco de 96 bits. O cliente retira o fragmento da barra de endereços e guarda o código em memória durante a entrada. O servidor grava o hash, sem colocar o código em logs. O QR é uma forma de convite, nunca um prontuário público. A inspeção após autenticação mostra apelido, relação e escopos propostos. Mantenha o link privado.
- Todas as permissões são aplicadas no backend. O acompanhante não edita registros de saúde. A entrega de um item não permite consultar as respostas dos demais. O perfil de gestão não acessa a rede. O consentimento do Insights é independente.
- O servidor recusa novas consultas depois de revogar. A outra tela descarta a projeção ao detectar a alteração, normalmente no próximo ciclo de quatro segundos. Ao perder a conexão ou mudar de pessoa, limpa o painel. A aplicação não grava a projeção no armazenamento persistente do navegador. Nenhum sistema consegue recolher cópias, fotos de tela ou dados que alguém já viu. Há uma janela até a próxima consulta e dependência do agendamento do navegador.
- A auditoria registra consultas com conteúdo por vínculo, agrupadas em intervalos de um minuto. A prévia não gera recibos. Notificações preservam categoria, ação, horário e referências, sem texto clínico. Revogação não apaga o histórico da titular. Faltam política de retenção e revisão formal de privacidade.
- Localização temporária foi adiada. Não há autorização de geolocalização da rede, acesso automático, envio de coordenadas ou histórico de deslocamento. A busca voluntária já existente no SUS é independente.

Protótipo para uso com dados fictícios. Nenhuma declaração de conformidade integral com a LGPD.
