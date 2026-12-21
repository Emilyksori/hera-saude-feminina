# Homologação da candidata 1.0.0

**NO-GO para a entrega final.** A candidata está operacional no endereço DuckDNS. A demonstração autenticada da Rede de Apoio não está preparada para a banca. A validação também confirmou credenciais demonstrativas reutilizáveis na instância publicada e contraste de 1,01:1 para textos do cartão destacado do Insights. Os relatórios e as matrizes estão na main. As evidências brutas permanecem locais.

## Congelamento e equivalência

Em 21/12/2026, a `main` oficial apontava para `9ba1acedfce396fa1b67d71844ea6d7c10b4ba7a`, igual ao checkout de fontes da VPS. O serviço usa a release `e9d4e09dffa1b8df35f24cb1907d3298b9018512` e as imagens `hera-frontend:e9d4e09`, `hera-backend:e9d4e09`, `hera-postgres:e9d4e09` e `hera-caddy:e9d4e09`. O manifesto e os IDs em execução coincidiram. Entre revisões, os únicos itens alterados nos caminhos de empacotamento foram exclusões de material de QA no `.dockerignore` e a remoção do guia histórico `deploy/VPS.md`. Os 58 ativos conferidos por hash coincidiram com a candidata.

A configuração usa o projeto Compose `hera`, arquivos base, produção e release, Fastify 5.12.10, Prisma 7.10.1, pg 8.23.1 e PostgreSQL 17. O ambiente local usou Node 24.19.0 e o lockfile existente. As 12 migrations em produção coincidiram por nome e checksum. A branch local de QA contém os artefatos sem commit e mudanças de infraestrutura de testes. Não foram encontradas correções de produto posteriores no commit candidato. O OCR aprovado abaixo é um novo resultado de execução, sem alteração da aplicação.

## Resultado da aceitação

17 jornadas planejadas, 16 com veredito, **13 PASS**, **3 FAIL**, **1 BLOCKED** e **0 NOT RUN**. A unidade é a jornada no recorte explícito da [matriz CSV](TESTES_DE_ACEITACAO.csv), não cada item da lista original. A jornada bloqueada contém verificações parciais. Os PASS de gestação, pós-parto e menopausa referem-se à navegação e persistência conferidas, com escopo adicional documentado por fase.

O QA histórico marcou REJECTED ao avaliar apenas `herasaude.tech`. A nova rodada confirmou [a URL efetivamente publicada](https://herasaude.duckdns.org/) com HTTPS, saúde, API, favicon, manifesto e painel sintético. `herasaude.tech` voltou a falhar em resolução DNS. A equipe deve usar o DuckDNS como referência técnica enquanto não houver outra definição.

- **Cadastro, ciclo, consulta e autorização.** Novo Cypress com duas aprovações em banco vazio. O PDF A4 emitido foi aberto, renderizado e inspecionado. A unidade selecionada permaneceu e os itens desmarcados ficaram fora. O vínculo, compartilhamento e revogação passaram no ambiente isolado.
- **Vision publicado.** Um JPEG sem MIME nem extensão gerou três valores e unidades corretos em Chromium. A prévia exigiu revisão e a seleção continuou desligada. O formulário manual abriu e aceitou edição local. As duas operações foram canceladas e o estado anterior coincidiu. O resultado não generaliza para câmera física, baixa qualidade, WebKit publicado ou outros laudos.
- **Demonstração autenticada.** Emily e Matheus entraram e abriram os painéis. O acompanhante recebeu 403 na rota de Devices e a resposta declarou `no-store`. O cenário demo não mostrou vínculo ativo. Estado privado não foi capturado em imagem.
- **Segurança e dados de saúde.** Cookie publicado com Secure, HttpOnly e SameSite Strict. Sem service worker registrado, controlador ativo ou Cache Storage nos contextos observados. QA isolado sustentou as verificações de consentimento, acesso cruzado e revogação. O ciclo declara que a estimativa não confirma ovulação nem indica dias seguros. O PDF se identifica como relato pessoal e o texto de Bloom como declaração sem confirmação institucional. Alertas de treinamento usam simulação e polling.
- **Visual e inclusão.** Entrada e Insights abriram em 390 e 1440 px sem overflow horizontal. A inspeção de imagem do painel escuro levou à medição do cartão destacado, que falhou no contraste de dois textos de 13 px. O limite de referência para texto normal é 4,5:1. O axe e os seis temas amostrados no QA anterior não cobrem toda a interface. [WCAG 2.2, contraste mínimo](https://www.w3.org/TR/WCAG22/#contrast-minimum)
- **PWA.** Manifesto e favicon disponíveis. Instalação, atualização e recuperação de uso em dispositivo físico ficaram pendentes. Navegadores emulados e WebKit Linux não equivalem a Safari em iPhone.

## Defeitos e encaminhamentos

| ID | Severidade | Observação e reteste necessário |
| --- | --- | --- |
| UAT-BUG-001 | S2 | Ambos os perfis demo existem e autenticam. A consulta filtrada e o portal confirmaram ausência de vínculo para apresentar a rede. Preparar demonstração segregada e retestar o acesso sem dados reais. UAT-HERA-010. |
| UAT-BUG-002 | S2 | A revisão identificou reutilização de credenciais em dois perfis demonstrativos. Substituir os acessos e separar a demonstração do ambiente publicado. Os detalhes operacionais do achado permanecem nas evidências locais. |
| UAT-BUG-003 | S3 | Em Chromium, 390 px, painel público escuro, `pessoas` e a comparação mensal do cartão Participantes autorizadas ficaram em 1,01:1. Corrigir contraste e retestar os temas e estados relevantes. UAT-HERA-015. |
| UAT-BUG-004 | S4 | PDF A4 recém-gerado apresentou um `?` no separador e `1 dias` no resumo. O conteúdo selecionado continuou legível e as unidades preservadas. Retestar texto e renderização depois de eventual correção. UAT-HERA-014. |
| BUG-HERA-001 | S2 | `herasaude.tech` não resolve na amostra. O DuckDNS permanece público. Usar um único endereço autorizado nos materiais de envio. |
| BUG-HERA-002 | S3 | A segunda aba continua rotulada Ciclo nas demais fases. O teste de fase e a comparação de runtime sustentam a pendência. UAT-HERA-016. |

Nenhum S1 foi identificado no recorte. A auditoria não avaliou todos os registros de produção, o histórico de segredos ou todo o conteúdo dos logs. Foram verificadas contagens recentes de erros e padrões selecionados na árvore Git, sem reproduzir dados ou valores. A homologação é técnica e não representa validação clínica, legal ou regulatória.

## Infraestrutura e recuperação

Caddy respondeu por HTTPS. Frontend, API e PostgreSQL saudáveis, com volumes `hera_certificates`, `hera_config` e `hera_pgdata` presentes. Amostra de VPS com 451 MiB usados, 1.298 MiB disponíveis, swap sem uso, 36 GB livres e CPU por contêiner entre 0,00% e 0,01%. Nenhum indicador crítico ou 5xx no filtro agregado de 30 minutos.

O backup anterior existente passou pela verificação de SHA-256 e leitura integral sem restauração na VPS. O teste de restauração de dados sintéticos da etapa de QA foi reaproveitado. O guia [Produção](../../docs/DEPLOY_PRODUCAO.md) registra a recuperação e a reversão com imagens preservadas. Nenhum serviço de produção foi reiniciado e os testes de navegador bloquearam escritas de produto.

## Retestes posteriores

- **Credenciais demo.** As duas senhas foram substituídas na VPS e quatro sessões ou tokens anteriores foram revogados. Os dois acessos antigos retornaram HTTP 401. A interface, a saúde do banco e o índice da demonstração pública continuaram respondendo. As contas e os registros foram preservados.
- **Demonstração da banca.** A URL validada é o DuckDNS. O painel sintético dispensa credenciais. A Rede de Apoio pode ser apresentada pela galeria e testada com vínculo e revogação no laboratório isolado. O vínculo demonstrativo na VPS segue fora desse roteiro.
- **Correções locais.** O texto secundário do cartão destacado usa a cor de primeiro plano do cartão. A aba principal assume o nome da fase selecionada. O Passaporte usa separador suportado pelo PDF e a forma singular quando há um dia registrado. No reteste local, o contraste em 390 px foi de 5,18:1 a 12,96:1 entre as seis paletas, com 9,97:1 no Eclipse. Passaram os três casos de fase, os cinco de Insights e os dois de jornada central. A extração de texto do PDF confirmou o separador e “1 em 1 dia”.

Os resultados originais permanecem acima para rastreabilidade. A reavaliação da candidata publicada fica pendente até a publicação e o reteste das correções de interface.

## Evidências e decisão humana

Novas evidências em `qa/evidencias/homologacao/v1.0.0/`. Os arquivos `disponibilidade.txt`, `infraestrutura.txt`, `ativos.txt`, `repositorio.txt`, `navegador-publicado.tsv`, JUnit, `inspecao-pdf.txt`, `contraste-insights.json` e capturas públicas identificam a rodada. O Git ignora essa pasta. Os resultados anteriores continuam no [índice de QA](../relatorios/EVIDENCIAS.md).

Para concluir a entrega, a responsável precisa confirmar o hostname e os requisitos recebidos da organização, aprovar o modo de demonstração autenticada segregado e tratar as pendências essenciais. A banca já pode consultar os relatórios versionados. Após as correções, retestar as jornadas afetadas e registrar a decisão no [termo](TERMO_DE_HOMOLOGACAO.md). O [checklist](CHECKLIST_RELEASE.md) diferencia os itens já comprovados dos materiais e instruções ainda pendentes.

Este parecer não recomenda a tag `v1.0.0` agora. Notas de release, changelog, publicação e envio ficam para depois da aprovação humana e do reteste aplicável.
