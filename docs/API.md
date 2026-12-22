# API da HERA

Acesse [Swagger](http://localhost:3000/api/docs/) e [OpenAPI JSON](http://localhost:3000/api/docs/json) pela mesma origem da interface. Os esquemas de entrada estão em `backend/src/validation.ts`, `auth.ts`, `support.ts` e `care.ts`.

## Acesso

Envie as escritas como JSON com `Content-Type: application/json`, `X-Hera: 1` e `Origin` igual a `APP_ORIGIN`. A aplicação usa o cookie de sessão HttpOnly e SameSite Strict por até sete dias. Em produção exige origem HTTPS e usa o cookie Secure `__Host-hera`. Nas telas autenticadas, o cliente inclui `X-Hera-User` para detectar trocas de conta entre abas. A API determina a identidade pela sessão.

| Operação | Comportamento |
| --- | --- |
| `GET /healthz` | O servidor da interface responde `ok`. |
| `GET /api/health` e `GET /api/health/db` | Verificam a API e o acesso à tabela de contas, respectivamente. |
| `POST /api/register` | Cria conta com perfil, preferências, aceite obrigatório, opção de participação agregada e diário vazio. Só permite `USER` ou `COMPANION`. |
| `POST /api/login` e `POST /api/logout` | Inicia sessão com e-mail e senha ou encerra a sessão atual com corpo `{}`. |
| `POST /api/password` e `DELETE /api/account` | Exigem senha atual. A troca encerra as sessões. A exclusão também remove os registros e vínculos da conta. |
| `POST /api/forgot` e `POST /api/reset` | A recuperação por e-mail depende de `SMTP_URL` com SMTPS e `MAIL_FROM`. O token de redefinição vale 15 minutos e só pode ser usado uma vez. |
| `GET /api/state` | Retorna os dados da própria conta, a revisão e a data de São Paulo. |
| `PATCH /api/state` | Exige `userId` da sessão e `revision` atual. Retorna a nova revisão. |
| `GET /api/attachments/{id}` | Entrega JPEG somente à conta proprietária, pelo UUID do anexo. |
| `GET /api/support` | Lista vínculos da conta. Apenas pedidos ativos incluem o conteúdo compartilhado, a validade e a resposta. |
| `POST /api/support/invite` | A titular informa o e-mail de uma conta acompanhante existente. O convite aparece dentro da aplicação. |
| `POST /api/support` | Exige `id`, `version` e a ação permitida à participante. |
| `GET /api/insights` | Aceita apenas gestão e administração, com mês e cidade obrigatórios. |

## Escritas e privacidade

- Cada coleção enviada ao estado substitui a coleção correspondente em uma transação. Omita as coleções intactas. Use datas de calendário `AAAA-MM-DD`. Resultados mantêm valor textual e unidade juntos.
- Para anexar, envie `docs` com o `attachmentId` e `upload` com o mesmo `id` e o JPEG em URL de dados. A remoção do documento elimina o anexo sem referência. A imagem é opcional. O OCR pode errar datas, números e acentos.
- A acompanhante aceita ou recusa o convite com `accept` ou `decline`. A titular confirma o conteúdo de `request` em `share`, por 1, 60 ou 1440 minutos. A acompanhante pode usar `reply` dentro do prazo. Ambas podem usar `revoke`. O servidor verifica a versão do vínculo e o prazo a cada operação. O vencimento impede novas leituras e respostas. A revogação também limpa o conteúdo do pedido.
- A consulta de gestão usa `month=AAAA-MM` e `territory` igual a Sorocaba, Campinas ou São Paulo. Conta participantes com registros de sintomas no mês, cidade correspondente e consentimento atual. A edição do perfil ou a retirada da autorização afeta as consultas seguintes, inclusive de meses anteriores.
- Com menos de 10 participantes, `counts` é nulo. A recorrência exige registros em dias distintos e só aparece se houver ao menos 10 participantes recorrentes e 10 demais. As contagens são arredondadas para baixo em múltiplos de cinco. A exportação CSV usa os mesmos agregados.

## Respostas de erro

O corpo de erro da API contém `error`. Os casos mais comuns são dados inválidos (400), credenciais ou sessão inválidas (401), origem ou autorização recusada (403), registro indisponível (404), conflito de revisão ou cadastro (409), excesso de tentativas (429) e serviço indisponível (503). Após conflito de revisão, recarregue e confira as mudanças antes de reaplicar uma edição. Ao recarregar, as alterações locais ainda sem confirmação serão perdidas.

## HERA Vision

O OCR e o PDF.js rodam no navegador. A API recebe os campos confirmados no estado da conta. O arquivo PDF nunca é enviado para leitura. Uma página pode ser anexada como JPEG por escolha separada da usuária, pelo fluxo de anexos já existente.

| Campo em `PATCH /api/state` | Contrato |
| --- | --- |
| `visionReviewed` | Envie `true` ao enviar documentos com UUID ou resultados com origem ou vínculo. A tela desmarca a confirmação quando a seleção ou os campos mudam. O formato antigo de resultado manual continua aceito. |
| `docs[]` | `id` é um UUID único na coleção da conta. Além de `name`, `category`, `date`, `text` e `attachmentId`, aceita `lab` até 120 caracteres, `collected` e `released` como data passada ou de hoje, ou string vazia. A liberação não pode anteceder a coleta. |
| `docs[].structured` | Um documento estruturado com UUID pode guardar apenas metadados e `text` vazio. Com autorização para texto integral, `text` guarda a versão revisada e `original` pode guardar a leitura anterior à correção. Limite de 60 mil caracteres por campo. |
| `exams[]` | `name` até 65 caracteres, `date` no calendário de São Paulo, `value` textual com até 10 dígitos inteiros e 8 decimais separados por ponto ou vírgula, `unit` obrigatória até 32 caracteres, `ref` até 160 ou string vazia. |
| `exams[].origin` | `manual`, `OCR` ou `PDF`. Registros anteriores podem não ter origem. No OCR e no PDF, `readValue` e `readUnit` guardam em par a leitura do item selecionado antes das correções. |
| `exams[].documentId` | Exige origem e um UUID em `docs` da própria conta. Se a requisição omitir `docs`, o servidor consulta a coleção persistida da sessão. |
| Resposta | `revision` atualizada e, ao enviar exames, `possibleDuplicates` com os índices a partir de zero das repetições de nome normalizado, data, valor numérico e unidade. Nenhum resultado é descartado por esse aviso. |

Para importar, envie as coleções completas de documentos e exames na mesma chamada, incluindo os itens anteriores. Qualquer erro de validação, vínculo ou revisão impede a gravação do lote. Para editar ou excluir resultados, envie a coleção de exames atualizada. Para excluir um documento mantendo os resultados, remova o vínculo nos itens enviados ou envie apenas a coleção de documentos. O servidor desvincula os resultados remanescentes quando os exames são omitidos.

O histórico está em `GET /api/state`. A API mantém o limite existente de 3.000.000 de bytes por requisição, inclusive anexos e todas as coleções alteradas. Acompanhantes e gestão não recebem as coleções de exames ou documentos.

## HERA Care

Rotas privadas para `USER`. Exigem sessão e devolvem `Cache-Control: no-store`. Não aceitam `userId` ou filtros de conta. Nos GET, envie `range=7d|30d|90d|6m|12m` (padrão `30d`) **ou** o par `start=AAAA-MM-DD&end=AAAA-MM-DD`. Datas válidas de 1900-01-01 até hoje em São Paulo, sem inversão. Os limites são inclusivos. Repetições, campos desconhecidos e combinações ambíguas retornam 400.

| Operação | Conteúdo |
| --- | --- |
| `GET /api/care/summary` | Revisão, hoje, fase, janelas atual e anterior, contagens gerais em `now`, `todayMetrics` quando aplicável e os quatro blocos abaixo. |
| `GET /api/care/symptoms` | `symptoms` com frequência, meses, pares por dia e fase dos episódios. `limited` informa se o limite de pares foi atingido. |
| `GET /api/care/trends` | `trends` com período anterior, mudanças por tipo, evolução mensal e avaliações diárias. |
| `GET /api/care/cycle` | `cycle` com histórico, método e estatísticas. Retorna bloco nulo fora da fase Ciclo. |
| `GET /api/care/exams` | `exams` por marcador e unidade. Histórico decrescente com leitura anterior à revisão quando disponível. `delta`, `absolute` e `percent` podem ser nulos. |
| `POST /api/care/consultation-summary` | Recebe JSON com a seleção. Retorna `{"text":"…"}` para revisar no navegador. Limite de 20 chamadas por minuto por IP. |

Cada GET inclui `revision` e `window` com `current`, `previous` e `length`. O cliente associa `ids` aos eventos e `position` ao índice do exame em `GET /api/state` na mesma revisão. Consulte as [fórmulas e limitações](HERA_CARE.md).

Exemplo de corpo sintético para o POST, com revisão e posições a substituir pelas da sessão.

```json
{
  "revision": 3,
  "start": "2026-01-01",
  "end": "2026-01-31",
  "eventIds": [15],
  "fields": ["pain", "duration", "impact"],
  "examPositions": [0],
  "docPositions": [],
  "medicationPositions": [],
  "question": "Quais registros devo levar ao retorno?"
}
```

Somente `revision` e `end` são obrigatórios no esquema. Sem `start`, considera-se o início do diário. Envie ao menos um item ou texto. Cada lista de registros aceita até 5000 identificadores distintos, com IDs positivos de episódios e posições a partir de zero nas demais listas. O servidor limita os itens ao período e à titular. Campos opcionais em `fields` são `pain`, `duration`, `impact`, `flow`, `mood`, `description` e `note`. As listas começam vazias. `meds` aceita até 400 caracteres e `question` até 800. O POST não aceita parâmetros na URL. A seção de cálculos considera só episódios e campos selecionados. O resumo não é persistido.

Erros incluem 400 para seleção inválida ou vazia, 401 para sessão ausente, 403 para perfil ou origem sem autorização, 409 para revisão divergente ou registros indisponíveis no recorte e 429 para excesso de requisições.

O `PATCH /api/state` aceita `events[].phase` opcional ou nulo. Os códigos são 0 para ciclo, 1 para gestação, 2 para pós-parto, 3 para menopausa e 4 para saúde geral. Ao substituir a coleção, preserve o valor dos episódios existentes.

## HERA AI

As três rotas são exclusivas da titular autenticada, sem parâmetros na URL. As escritas exigem a origem configurada, JSON e `X-Hera: 1`. Todas as respostas usam `Cache-Control: no-store`. A API não aceita instruções livres, URLs de provedor nem identificador de conta no corpo.

| Operação | Contrato |
| --- | --- |
| `GET /api/ai/health` | Retorna `available` booleano. Verifica se o modelo está na lista local sem iniciar uma geração. |
| `POST /api/ai/preview` | Valida a seleção abaixo. Retorna `records` para revisão, `facts` com contagens, `insufficient`, `ticket` e `expires` em milissegundos Unix. A prévia não consulta o modelo. |
| `POST /api/ai/generate` | Repita a seleção exata com `ticket`, `expires` e `consent: true`. Retorna `text` e `source` igual a `ollama` ou `care`. No segundo caso, `reason` indica `insufficient`, `offline`, `invalid`, `timeout`, `busy` ou `limit`. |

Exemplo sintético de prévia. Use a revisão e as posições de exames da sessão atual, a partir de zero. Os identificadores dos episódios são positivos.

```json
{
  "goal": "consultation",
  "revision": 1,
  "start": "2026-01-01",
  "end": "2026-01-31",
  "eventIds": [1],
  "examPositions": [0],
  "fields": ["duration", "pain", "impact"]
}
```

Todos os campos são obrigatórios. Escolha `summary`, `consultation` ou `explain`. As datas são inclusivas, de 1900-01-01 até hoje em São Paulo. Cada lista de registros aceita no máximo 100 itens distintos. Escolha pelo menos um item entre ambas. Use `fields: []` para omitir detalhes opcionais.

A assinatura da prévia vale dez minutos no processo que a criou. A geração relê a seleção e confere titular, revisão, período, objetivo, campos, conteúdo e validade. Mudanças exigem nova prévia. Cada solicitação requer o aceite. O ticket não é de uso único. Para cancelar, interrompa a requisição. A desconexão interrompe a espera e descarta o retorno.

Erros HTTP incluem 400 para dados inválidos ou falta de aceite, 401 sem sessão, 403 sem permissão, 409 para divergência ou expiração e 429 acima de 15 solicitações de geração por minuto por IP. O limite interno de seis tentativas por minuto por conta retorna o texto por regras. Ver [arquitetura e limites](HERA_AI.md).

## HERA SUS

Todas as operações exigem a titular autenticada. Os POSTs usam as mesmas verificações de origem e JSON do restante da aplicação. A conta é determinada pela sessão. A documentação interativa em `/api/docs/` inclui os corpos dos POSTs e os parâmetros de caminho e consulta. As telas nunca enviam a localização pessoal para estas rotas.

| Operação | Entrada e resultado |
| --- | --- |
| `GET /api/sus/cities` | `summary` inclui data e totais do catálogo. `cities` contém código de seis dígitos, UF e nome. |
| `GET /api/sus/units?city=355220` | `units` com CNES, nome, categorias, bairro, endereço, telefone, turno, serviços e ponto opcional. Busca sem resultado devolve lista vazia. Filtros locais e páginas de oito no navegador. |
| `GET /api/sus/favorites` | `favorites` com cidade, CNES e nome disponível. |
| `POST /api/sus/favorites` | `city` de seis dígitos, `cnes` de sete e `active` booleano. Ativar valida a unidade na cidade. Desativar preserva a linha. |
| `GET /api/sus/journeys` | Filtros `status` (Ativa, Finalizada, Arquivada) e `page`. Lista título, situação, versão, dados da próxima ação, contagens e próxima etapa. Padrão Ativa. |
| `GET /api/sus/journeys/{id}` | Jornada com detalhes privados, etapas por data de pedido e histórico por versão decrescente. `page` pagina o histórico. |
| `POST /api/sus/journeys` | Cria ou atualiza título e detalhes completos. Envie `id` e `version` apenas na edição. Requer `revision` atual do diário. Retorna UUID e versão. |
| `POST /api/sus/status` | `id`, `version` e `status`. Finalizadas ou arquivadas precisam ser reabertas antes da edição. |
| `POST /api/sus/steps` | Envie UUID e versão da jornada. Para edição, inclua o `stepId` retornado na criação e mantenha o vínculo `from`, se houver. A resposta inclui nova versão e UUID da etapa. |
| `GET /api/sus/waits` | `page` pagina pedidos de jornadas ativas. Retorna `waiting`, `completed`, `longest` (nulo se não há espera) e `items` com situação e dias. Não inclui notas ou orientações. |

As listas paginadas retornam dez itens por página, a partir de 1. As listagens de jornadas e esperas incluem `total`, `page` e `size`. O histórico usa a versão como número de mudanças. Uma conta sem registros começa com listas vazias.

Exemplo de criação com dados sintéticos. Envie listas e textos atuais ao editar, pois campos opcionais omitidos voltam ao padrão vazio.

```json
{
  "revision": 0,
  "title": "Consulta de teste",
  "specialty": "Especialidade de teste",
  "unit": "Unidade sintética",
  "note": "",
  "next": "Conferir horário",
  "eventIds": [],
  "examKeys": [],
  "checklist": [{"text":"Separar documentos","done":false}]
}
```

Cada lista de vínculos aceita até 100 identificadores distintos e a lista de preparo até 40 itens. O GET de estado acrescenta `examKeys`, na ordem de `exams`. Para manter a identidade, o cliente reenvia a chave no campo `stableId` de cada exame no PATCH de estado, inclusive ao reordenar ou corrigir. O Vision cria UUIDs para novas leituras. Para clientes antigos que omitem a chave, cada linha recriada recebe uma nova e vínculos anteriores podem ficar indisponíveis. A API confere a existência dos exames e dos episódios na conta ao gravar os vínculos.

Exemplo de etapa. Substitua a identificação e a versão pelos valores da jornada da sessão.

```json
{
  "id": "00000000-0000-4000-8000-000000000001",
  "version": 1,
  "kind": "Consulta",
  "name": "Atendimento sintético",
  "requested": "2026-01-05",
  "scheduled": "2026-01-12",
  "attended": "2026-01-12",
  "reminder": null,
  "after": {"pending":"Conferir retorno","returnDate":"2026-02-02"}
}
```

Tipos permitidos incluem Necessidade, Consulta, Encaminhamento, Exame e Retorno. Os campos opcionais `unit`, `specialty` e `note` pertencem à etapa. `after` aceita `guidance`, `exams`, `referral`, `prescribed`, `returnDate` e `pending` apenas em consulta ou retorno realizado. `from` identifica uma etapa realizada da mesma jornada. A nova solicitação não pode preceder a realização vinculada. Solicitação e realização devem estar no passado ou no dia corrente em São Paulo. Agendamento, realização e lembrete não podem anteceder o pedido. Uma necessidade não tem agendamento. A realização encerra o lembrete e a data de retorno não pode preceder o atendimento.

A API rejeita entrada inválida com 400, falta de sessão com 401, origem ou perfil indevido com 403, detalhe ausente ou alheio com 404 e edição conflitante ou seleção indisponível com 409. Limite de tráfego retorna 429 e indisponibilidade do catálogo ou do serviço retorna 503. Não há rota de exclusão de jornada ou sincronização com o governo.

O resumo do Care também aceita `frequency` booleano, `allergies` até 400 caracteres e `info` até 800. O texto adicional só entra quando preenchido e não integra o prompt da IA.

## Etapa 07

As operações da titular exigem papel USER, sessão e propriedade no servidor. POST usa JSON, origem autorizada e X-Hera. Versão zero cria, versões posteriores precisam coincidir com a atual. Uma gravação bem-sucedida devolve a nova versão. Entrada inválida retorna 400, ausência de sessão 401, papel proibido 403, etapa inexistente ou de outra titular 404 e conflito de versão 409. Os parâmetros de consulta aceitos pelo observatório são fechados.

| Rota | Contrato |
| --- | --- |
| GET /api/contribution?page=1 | Decisão vigente, município, versão e dez decisões por página, da mais nova para a mais antiga |
| POST /api/contribution | Objeto com version, purposes sem duplicatas e municipality. Finalidades possíveis são symptoms, waits, barriers, phase, age, place e dignity. Apenas place exige o código municipal de seis dígitos do índice CNES. Nos demais casos envie null. Lista vazia revoga todas as novas finalidades |
| GET /api/sus/barrier?stepId=UUID | Resposta da etapa, ou versão zero sem escolhas |
| POST /api/sus/barrier | stepId, version, removed, choices e answers. Escolhas 0 a 11 seguem a ordem do [questionário](HERA_BARREIRAS.md). 12 significa sem dificuldades e 13 significa recusa. As duas são exclusivas. A recusa exige respostas vazias. Para excluir envie removed verdadeiro, choices vazio e cinco strings vazias |
| GET e POST /api/dignity | Consulta no mês corrente. POST recebe version e answers. Em ambos os questionários, answers contém cinco strings na ordem das perguntas, cada uma Sim, Não, Prefiro não responder ou vazia |
| POST /api/sus/steps | O par opcional outcome e closed indica Cancelada ou Interrompida com data de encerramento entre solicitação e hoje. Incompatível com atendimento, lembrete e Necessidade. GET /api/sus/waits acrescenta ended para encerramentos sem atendimento |
| GET /api/observatory | MANAGER ou ADMIN. Exige month no formato AAAA-MM, de 2000 até o mês local. Aceita uf e city apenas com a UF correspondente. Exemplo de filtro territorial em SP com city=355220 |
| GET /api/demo/observatory | Mesmos filtros, somente leitura sintética com HERA_DEMO=1 fora de produção. Nenhuma consulta a contas. Fora desse modo responde 404 |

Para gestão, GET /api/state devolve apenas role. O observatório devolve demo, month, through, reference, filtros, stats, groups, series, states, cities, cnes e catalogDate. Cada item de grupo contém label, people, base, count e percent. Valores protegidos ou ausentes são nulos. A lista de municípios só aparece preenchida na UF selecionada. A consulta antiga GET /api/insights não habilita o observatório. Relatórios são montados no navegador a partir de nova consulta aos agregados. Veja [fórmulas e supressão](METODOLOGIA_INDICADORES.md).

## Rede de apoio

Rotas autenticadas para USER e COMPANION. Toda escrita requer cabeçalhos e sessão conforme a seção Acesso. O [Swagger de desenvolvimento](http://localhost:3000/api/docs/) usa os contratos estritos em `backend/src/network-contract.ts`. O suporte por e-mail anterior só manipula pares fora da nova gestão. As permissões e regras de projeção estão [nesta matriz](PRIVACIDADE_REDE_APOIO.md).

| Rota | Contrato principal |
| --- | --- |
| GET `/api/network` | Retorna vínculos, convites sem código, avisos, preferências, itens, acessos e eventos da titular. `page` começa em 1, com até 30 itens, 30 avisos e 20 acessos. `summary=1` reduz os itens aos pedidos manuais abertos e omite histórico de acessos e simulações. |
| GET `/api/network?link=UUID` | Projeção do vínculo selecionado pela pessoa acompanhante. Sem autorização ativa, itens e alertas ficam vazios. Um vínculo de terceiros é recusado. |
| GET `/api/network?preview=UUID` | Prévia da titular, sem recibos ou reservas. |
| POST `/api/network/connect` | `create` recebe relation e scopes, aceita replace e devolve código, link e QR uma única vez. `inspect` e `accept` recebem code, com agree explícito no aceite. `cancel` usa id. Limite de 12 chamadas por minuto na rota. |
| POST `/api/network/access` | `policy` exige id, version, relation, scopes, minutes e verified. `pause`, `resume`, `revoke`, `offer`, `join` e `leave` exigem vínculo e versão. `all` usa confirm. `read` recebe o id do aviso. `preferences` grava categorias silenciadas, som, vibração e favoritos. |
| POST `/api/network/items` | id UUID, links distintos de 1 a 15, minutes e body discriminado por kind. Edição exige version. Uma única entrega para tarefa ou cápsula. `reading` exige posição e revisão da titular, `exam` exige identificador estável do resultado. |
| POST `/api/network/reply` | id do item, link e version. Operações received, seen, answer, cancel, finish, favorite, reserve e release. A resposta individual aceita accepted, going, call, later, refused, custom, started e done. later e custom exigem mensagem. |
| POST `/api/network/training` | Só no laboratório. start exige UUID, links e cenário autorizado. Opcional secondary entre os participantes. received, seen, assist e close exigem evento e vínculos válidos. Nenhum campo para valor livre. |

Os tipos persistidos incluem check, help, request, appointment, task, preference, wish, moment, profile, phase, period, pregnancy, measurement e historical. O servidor materializa os dois últimos a partir de registros da titular. `minutes` positivo conta a partir da escrita, `null` indica prazo aberto quando permitido e `keep` preserva o vencimento válido na edição. Check-in e pedido manual têm teto de 24 horas. Envie instantes ISO em UTC e datas civis no calendário de São Paulo.

O servidor evita repetição por UUID e restringe mutações por versão, chave de entrega e transação. Uma escrita concorrente pode retornar 409 ou recusa de autorização por versão inválida. Consulte o estado atual antes de reenviar. Leituras privadas usam `Cache-Control: no-store`. Nunca inclua convite em parâmetro de consulta, log ou evidência.
## Bloom

GET `/api/bloom` devolve somente o jardim da titular autenticada e inicializa o legado sob trava no primeiro acesso. A resposta contém versão, dia de São Paulo, modo de laboratório, configuração, produtos com unidades permitidas, registros e suas versões, itens visíveis, estágio, progresso, cuidados feitos no dia, metas, leituras e conquistas. Inventário é o conjunto com `at: null`. Nenhum ID de conta é aceito no corpo.

POST `/api/bloom` recebe JSON com versão lida, chave UUID de idempotência e uma ação. Use sessão, Origin autorizado, X-Hera e X-Hera-User como no cliente. Exemplo de edição de uma conta sintética.

```json
{"version":0,"key":"0cef1c2c-54df-4ebb-b0ed-3123cb105830","action":{"op":"settings","name":"Luz na mata","motion":true,"biome":"Mata Atlântica","light":"Noite"}}
```

| op | Contrato |
| --- | --- |
| settings | nome, ambiente, luz e movimento |
| entry | value e id apenas ao editar. Categoria, unidade, quantidade, município, destino, data, situação. Medicamentos exigem expiry e reviewed. Empresa usa company, end e target opcionais conforme registro |
| layout | items com id próprio, at nulo ou [x,y] de 0 a 6, fixed e flip. Valida o terreno inteiro |
| care, rename | id e kind de cuidado ou name |
| goal | value e id se existente. Meta com início, fim opcional, estado, categoria, quantidade e unidade quando aplicável |
| lesson | topic igual a bioma, apoio ou descarte |
| sample, grow | Somente no laboratório Bloom local. Contagem predefinida como string ou id da planta |

As duas operações usam no-store. O POST retorna a mesma representação da leitura. Erros 400 para esquema, item inválido, regra ou colisão, 401 sem login, 403 para papel sem autorização ou origem indevida, 409 para concorrência e 429 para limite de requisições. O [Swagger local](http://localhost:3000/api/docs/) inclui o esquema discriminado. A documentação interativa segue desligada em produção.

## Dispositivos · Etapa 12

A sessão deve pertencer à titular USER. As operações usam o mesmo controle de origem, sessão e X-Hera do restante da API. O [Swagger local](http://localhost:3000/api/docs/) documenta os parâmetros e a união discriminada das ações. Swagger permanece indisponível em produção.

- GET `/api/devices` fornece version, today, devices, order, lab, rows, more e prior. page inicia em 1, até 500 por página, mais recentes primeiro. Filtros opcionais indicator, origin, device UUID, from e to em AAAA-MM-DD. summary=1 devolve até oito leituras por indicador visível, sem notas das leituras. O relatório de período anterior usa from e indicator.
- POST `/api/devices` recebe `{version,key,action}`. Use a versão lida e novo UUID por comando, repetindo a chave em caso de reenvio. Há limite de 60 escritas por minuto, além do limite global. A transação bloqueia a linha da conta, confere propriedade e última versão. Conflito retorna 409. Sucesso retorna version, imported e skipped ou repeated. Releia depois.
- device recebe device com id, kind, name, maker, model, method, metrics, note, archived e favorite. panel recebe order sem repetição, incluindo opcionalmente cholesterol. record exige reviewed verdadeiro e rows de 1 a 500 eventos. edit requer id, row e reviewed verdadeiro. remove requer id e confirmed verdadeiro. preview devolve vetor de duplicidades para um lote já autorizado. A interface não usa esse POST antes de confirmar.
- Cada evento exige indicator, value como texto decimal, unit, measured ISO com deslocamento e origin Manual, OCR, CSV ou Apple Health. second é obrigatório em pressure, pulse é opcional. Demais metadados e unidades constam em backend/src/device-contract.ts. O retorno distingue measured e received, inclui normalized, history, reviewed e simulated falso. Registros simulados não são aceitos.
- GET `/api/network?link=UUID` e a prévia da titular projetam deviceReadings conforme last_INDICADOR e past_INDICADOR, sujeitos ao vínculo ativo e ao prazo. Não alteram o contrato de envio de alertas. O laboratório utiliza POST `/api/network/training` existente. Ver [privacidade e roteiro](HERA_DEVICES.md).

Exemplo sintético de action após revisão explícita

```json
{"op":"record","reviewed":true,"rows":[{"indicator":"pressure","value":"118","second":"76","pulse":"72","unit":"mmHg","origin":"Manual","measured":"2026-12-01T09:00:00-03:00"}]}
```

### Prazos declarados na Jornada SUS

Em `POST /api/sus/steps`, `legal` é opcional. `legal.oncologyRequest` só se aplica a `Exame` ou `Encaminhamento`. `legal.pathologyDate` aceita data civil ISO ou nulo para `Tratamento`. O dado fica no JSON privado da etapa. Nas leituras da titular, `overdueRight` é nulo ou contém a regra pública e o cálculo da espera pendente. Consulte os [critérios do aviso](HERA_SUS.md#prazos-informativos).

`GET /api/sus/journeys/:id` e `GET /api/sus/waits` incluem `hasBarrier` por etapa para a titular. O relato consulta a rota autenticada de barreiras existente. A API da HERA não recebe o rascunho editado. O arquivo de calendário também é gerado no navegador, sem rota própria.
