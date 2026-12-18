# API da HERA

Acesse [Swagger](http://localhost:3000/api/docs/) e [OpenAPI JSON](http://localhost:3000/api/docs/json) pela mesma origem da interface. Os esquemas de entrada estão em `backend/src/validation.ts`, `auth.ts` e `support.ts`.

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
