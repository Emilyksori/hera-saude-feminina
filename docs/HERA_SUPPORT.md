# HERA Support · rede de apoio

Etapa 10 em desenvolvimento local. Use apenas informações fictícias. A rede facilita combinações entre pessoas e não substitui atendimento profissional, assistência de emergência nem agendamentos do SUS.

## Para começar

1. Em **Apoio → Adicionar pessoa**, escolha o vínculo, inclusive personalizado, e marque só as autorizações desejadas. A relação nunca escolhe permissões.
2. Entregue o código, link ou QR exclusivamente à pessoa convidada. Vale 24 horas. O QR é gerado na própria instalação. O convite pode ser cancelado ou regenerado e o material antigo perde validade.
3. Em outro navegador, a pessoa entra ou cria uma conta. Abre o link ou usa **Usar código**, revisa e aceita. O aceite mostra à titular o apelido e o e-mail da conta. Confirme com a pessoa por um canal já conhecido.
4. Em **Confirmar identidade**, a titular confere as permissões e o prazo. A liberação depende dessa ação. A prévia serve para conferir os campos autorizados, sem gerar recibo.
5. A titular seleciona destinatários a cada envio. Em **Pessoas**, pode mudar permissões, pausar, retomar e revogar. A área **Histórico** lista envios e acessos recentes. Veja a [matriz de privacidade](PRIVACIDADE_REDE_APOIO.md).

A conta USER pode ser titular e acompanhar outra pessoa, com retorno por **Meu espaço pessoal**. A conta COMPANION abre o painel de acompanhamento. Com mais de uma titular, escolha **Pessoa acompanhada**. Perfil, foto, apelido, preferências e paleta pertencem à conta autenticada. No painel, **Hoje** reúne o que está autorizado, **Pedidos** agrupa tarefas, agenda e solicitações, **Carinho** guarda presentes e cápsulas, **Guia** oferece pesquisa e favoritos e **Perfil** abre as configurações.

O caminho por e-mail anterior continua para apoio pontual. Ele exige aceite e revisão de cada envio. Ativar as permissões individuais converte o par para o fluxo novo e encerra o compartilhamento pontual. As duas APIs não permitem administrar o mesmo vínculo simultaneamente.

## Recursos

- **Check-in** aceita múltiplos sentimentos, necessidades, texto e edição. Validade de até 24 horas. Não infere humor por ciclo. O pedido de espaço muda a sugestão de cuidado.
- **Pedidos** têm prioridade escolhida pela titular, data, hora e respostas individuais. O servidor grava envio e destinatários na mesma transação. Recebido exige confirmação do aplicativo. Visto exige ação explícita ou resposta. Uma resposta pode indicar aceite, recusa, ligação, deslocamento, alternativa de horário, texto próprio, andamento ou conclusão. A titular pode cancelar ou concluir. Vencimento é calculado pelo prazo. O histórico registra ações e horários e a entrega conserva a última resposta.
- **Jornada SUS** oferece compartilhar um compromisso, pedir companhia e delegar uma tarefa. O calendário é pessoal. Transporte e cuidados com crianças em Barreiras apenas oferecem um formulário revisável. A etapa e a titular são conferidas no servidor. Uma remarcação na etapa atualiza a data do compromisso, retira a hora anterior e exige novo aceite. O fechamento, a retirada da data ou o arquivamento interrompem o compartilhamento da agenda. Pedidos e tarefas associados têm datas próprias e precisam de revisão separada.
- **Meu universo** filtra desejos por preço informado, usa preferências para sugestões e inclui ideias gerais já existentes. Não há pagamentos, busca de preços nem anúncios. Fotos são reduzidas no navegador. O servidor valida formato e tamanho do campo e não busca URLs. Links HTTPS só abrem por ação da pessoa. Reservas são exclusivas e ficam fora da visão da titular.
- **Moments** permite envio nos dois sentidos, agendamento em São Paulo, abertura, favorito pelo destinatário e exclusão pela autoria. O texto excluído é retirado do item. A atividade mantém apenas metadados. Não há leitura por IA, inclusão no Passaporte ou Insights.
- **Avisos** mostra categoria e situação, sem prévia clínica. Permite filtrar a página, marcar como lido e abrir o item se ainda autorizado. Marcar um aviso não confirma ajuda. Som e vibração são opcionais e dependem do navegador e de interação. Falhas de conexão são sinalizadas na tela. Não há push nem confirmação com navegador fechado.
- **Guia** usa textos educativos e referências com data em `public/support-guide.js`. Inclui escuta e comunicação, ciclo, fases da vida, condições crônicas, direitos e acompanhamento de consultas. [HERA Alerta](HERA_ALERTA.md) descreve o pedido manual e o laboratório isolado.

## Arquitetura e manutenção

O cliente clássico `public/network.js` usa o estado de sessão existente e mantém a projeção em memória. Estilos em `public/network.css`. O Fastify usa contratos Zod em `network-contract.ts`, identidade por sessão, autorização e projeção em `network-policy.ts`, entradas em `network.ts`, comandos de itens em `network-items.ts` e simulação em `network-training.ts`. Consulte a [API](API.md#rede-de-apoio).

A migration incremental `202612190009_support` estende User e Support sem recriar as oito migrations anteriores. SupportCode guarda o resumo criptográfico do convite. NetworkItem armazena o conteúdo por tipo, NetworkDelivery associa versão, campos e resposta por vínculo, NetworkNotice registra ações e TrainingAlert guarda os cenários separadamente. Access é reutilizado para leituras. Escritas da rede usam transações serializáveis e versões. UUID repetido na criação não produz novo item. Em conflito, recarregue o registro antes de decidir se deve repetir.

O painel consulta o servidor a cada quatro segundos enquanto visível, sem conexão persistente no proxy. Em outras áreas da titular, lê um resumo sem fotos ou simulações e reduz a frequência fora do início. Eventos persistem e reaparecem após reconexão dentro da autorização. O histórico é paginado. A tela de outra titular é descartada antes da nova consulta. Não há garantia de entrega imediata. A ausência de confirmação requer outro meio de contato quando necessário.

## Execução local e implantação futura

No desenvolvimento já migrado e com .env criado por `npm run setup`, use a composição local abaixo. Antes de migrar outro ambiente, faça e verifique um backup e teste primeiro em banco isolado. Para manter o complemento de IA nativo existente, inclua também `-f compose.ai.yaml` somente no notebook onde já está configurado.

```sh
docker compose -f compose.yaml -f compose.override.yaml -f compose.demo.yaml -f compose.training.yaml up -d --build --wait
npm run verificar
```

Acesse [localhost](http://localhost:3000) e o [Swagger local](http://localhost:3000/api/docs/). Veja [testes](TESTES.md#etapa-10) e [progresso](PROGRESSO_ETAPA_10.md). Para uma futura publicação autorizada, seguir [o procedimento de produção](DEPLOY_PRODUCAO.md), sem composições de desenvolvimento ou treinamento. Validar backup restaurável, migration aditiva, imagem amd64, Caddy e cookies em homologação. Medir polling e fotos em equipamento equivalente, limitar retenção, verificar privacidade com usuários e manter uma imagem anterior compatível. Não reverter com reset. A versão publicada não recebeu a Etapa 10.

## Limitações

Não há recorrência automática de tarefas, rastreamento, localização temporária, sensores reais nem garantia de notificação em segundo plano. O histórico registra mudanças de estado, sem preservar cópias integrais de cada edição. As notificações e os itens têm páginas de 30 e o laboratório mostra até 30 eventos da sessão. A prévia é uma projeção de conteúdo, não uma reprodução de todas as preferências visuais da outra conta. Ainda faltam testes manuais em iPhone e com tecnologia assistiva, avaliação clínica e regulatória e revisão de proteção de dados antes de qualquer uso real.
