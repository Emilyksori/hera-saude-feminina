# Checklist da banca e da entrega

| Item do checklist informado | Resultado | Evidência ou pendência |
| --- | --- | --- |
| Projeto publicado, URL funcional, HTTPS | PASS | A entrada e o painel sintético abriram em [DuckDNS](https://herasaude.duckdns.org/). `herasaude.tech` continua sem resolução na sonda. |
| VPS HostGator | PASS | A VPS existente respondeu por SSH com a chave registrada, e o Compose confirmou as quatro imagens ativas. |
| GitHub público e `main` disponível | PASS | [Repositório](https://github.com/Emilyksori/hera-saude-feminina) respondeu sem autenticação. A referência remota corresponde à candidata. |
| Problema, solução, relevância para o SUS e tecnologias | PASS | [README público](https://github.com/Emilyksori/hera-saude-feminina/blob/main/README.md) explica o problema, a arquitetura, o setup e a operação Docker. |
| API, exemplos de configuração e avisos de licença | PASS | Contrato e guias técnicos, configuração de exemplo e 18 arquivos de licença/avisos/configuração no snapshot. 545 links relativos tiveram seus destinos conferidos. |
| Avaliação, matriz, dashboard e termo | PASS | Os documentos e o código do dashboard estão na `main`. As evidências brutas continuam locais. |
| Exclusividade de dados sintéticos | PARCIAL | Massa isolada, imagens, PDF e demonstração pública observados são sintéticos. A operação em produção não foi inventariada registro a registro. |
| Experiência pública de demonstração | PARCIAL | Insights foi identificado como sintético e abriu em 390/1440 px. Os dois logins funcionaram, mas a demonstração de rede entre titular e acompanhante não estava preparada. |
| Manuseio de credenciais | RETESTE OK | As duas credenciais antigas foram substituídas na VPS e retornaram HTTP 401 no reteste. Sessões e tokens anteriores foram revogados. A demonstração pública recomendada abre sem cadastro. |
| Regras oficiais de envio | PENDENTE | O anúncio confirma o evento e o envio do tema por e-mail. Instruções completas, material obrigatório e canal de submissão não foram confirmados. [Anúncio da organização](https://pt.linkedin.com/posts/bytech-girls_o-tema-foi-enviado-para-os-e-mails-que-voc%C3%AAs-activity-7538998734320349185-4vqi) |

**Materiais complementares.** Documentação técnica pública e capturas representativas desta rodada disponíveis. Relatório, termo e código do dashboard versionados. O dashboard é executado localmente. Apresentação, roteiro específico da banca e vídeo não foram encontrados na árvore Git avaliada. A obrigatoriedade desses materiais depende do regulamento recebido pela participante.

**Ensaio de avaliador.** Partindo do README público, é possível abrir a página de boas-vindas e o painel sintético sem conta. A entrada apresenta a proposta e o modo Insights identifica a origem demonstrativa. O percurso público de apresentação usa o painel sem login e a galeria de capturas sintéticas. Para demonstrar uma troca autenticada entre titular e acompanhante, use o laboratório isolado; o vínculo das contas na VPS segue pendente. O dashboard de QA pode ser iniciado localmente, mas ainda não tem um endereço público aprovado.

Nenhum e-mail de entrega foi enviado.
