# Casos da avaliação

## CT-BUILD · Build e análise estática

Engenharia · RNF-MAN-001 · P1 · Alta · Sanity, Regression · Checklist

Objetivo. As verificações básicas devem concluir com Node 24.

Pré-condição. Cópia local da revisão e dependências do lockfile.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Instalar pelo lockfile
2. Rodar setup, build, lint e typecheck

Esperado. Todos os comandos concluem com saída zero.

**PASS** · Instalação, setup, Prisma generate, compilação, lint e typecheck concluíram. Local

Evidência `rodada-2/automacao/build.log`. Defeito —. Automação `package.json`.

## CT-SMOKE · Saúde e correspondência dos arquivos estáticos

Infraestrutura · RNF-DISP-001 · P0 · Crítica · Smoke · Particionamento

Objetivo. Interface e API devem sinalizar disponibilidade.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Conferir saúde da API e banco
2. Comparar bytes, MIME e presença de arquivos

Esperado. API retorna ok e ativos correspondem à origem, inclusive OCR.

**PASS** · API de teste saudável e 59 ativos verificados por SHA-256, com MIME do WASM. Local

Evidência `rodada-2/navegador/smoke-files.log`. Defeito —. Automação `scripts/verify.mjs`.

## CT-AUTH · Sessão e recuperação de conta

Autenticação · RF-AUTH-001 · P0 · Crítica · Security, Integration · Transição de estados

Objetivo. Conta nasce vazia, recuperação usa token uma vez e sessões antigas são encerradas.

Pré-condição. API com PostgreSQL descartável e marcador test=true.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Cadastrar uma titular fictícia
2. Trocar sessão e redefinir senha em ambiente sem SMTP

Esperado. Rotas privadas exigem sessão e tokens não se repetem.

**PASS** · Cadastro, recuperação por token de uso único e invalidação de sessões passaram. PostgreSQL 17 descartável

Evidência `rodada-2/automacao/integration.log`. Defeito —. Automação `backend/tests/integration.test.ts`.

## CT-AUTH-UI · Entrada, onboarding e retorno de sessões

Autenticação · RF-AUTH-002 · P1 · Alta · Smoke, Functional · Transição de estados

Objetivo. A entrada da titular e do acompanhante deve respeitar o perfil da conta.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Entrar no fluxo de cadastro
2. Gravar dados sintéticos e sair
3. Entrar novamente em perfis distintos

Esperado. Dados próprios persistem e o acesso segue o papel.

**PASS** · Titular e acompanhante completaram os fluxos principais no Cypress. Seed e painel das duas contas foram conferidos também pelo roteiro final. Cypress em loopback

Evidência `rodada-2/navegador/smoke-core.log`. Defeito —. Automação `cypress/e2e/core.cy.js`.

## CT-AUTH-FORM · Validações de formulário e expiração no navegador

Autenticação · RF-AUTH-003 · P1 · Alta · Functional, Exploratory · Partições e limites

Objetivo. Formato de e-mail, senha, duplicidade e mensagens devem guiar a usuária.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Variar entradas ausentes, inválidas e duplicadas
2. Conferir exibir e ocultar senha
3. Expirar a sessão em ambiente isolado

Esperado. Sem criação inválida e com mensagem acionável.

**NOT RUN** · Sem execução nesta rodada. Local

Evidência indisponível. Defeito —. Automação —.

## CT-SEG · Isolamento, propriedade, papel e origem

Segurança · RNF-SEG-001 · P0 · Crítica · Security, Integration · Tabela de decisão

Objetivo. API valida sessão, titularidade e origem das gravações.

Pré-condição. API com PostgreSQL descartável e marcador test=true.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Comparar acesso anônimo, titular, outra titular e acompanhante
2. Conferir proteção de anexo, revogação e origem

Esperado. Somente o papel e a conta autorizados leem ou alteram dados.

**PASS** · Isolamento entre titulares, sessões, papéis, CSRF e anexos passaram, com no-store, nosniff e resposta de erro sem campos internos. PostgreSQL 17 descartável

Evidência `rodada-2/automacao/integration.log`. Defeito —. Automação `backend/tests/integration.test.ts`, `backend/tests/network.test.ts`, `backend/tests/devices.test.ts`.

## CT-SEG-REVIEW · Dependências, segredos e controles defensivos

Segurança · RNF-SEG-002 · P1 · Alta · Security · Revisão estática

Objetivo. Dependências ou arquivos públicos não devem expor segredos ou dados privados.

Pré-condição. Cópia local da revisão e dependências do lockfile.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Revisar inventário versionado e advisories
2. Inspecionar validação, headers e política de gravação

Esperado. Achados e limites da verificação registrados.

**PASS** · Nenhum padrão de segredo na árvore versionada. npm audit registrou um advisory alto em mysql2, dependência transitiva da CLI do Prisma, contado em dois pacotes. Registrado como BUG-HERA-003. Local

Evidência `rodada-2/automacao/security-review.log`. Defeito BUG-HERA-003. Automação `package-lock.json`.

## CT-DASH · Preferências, modo Essencial e atalhos

Dashboard · RF-DASH-001 · P1 · Alta · Functional, Accessibility · Transição de estados

Objetivo. A titular controla ordem e exibição; modos mantêm acesso a tarefas essenciais.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Alterar atalhos e indicadores
2. Recarregar
3. Ativar Essencial e ampliar texto

Esperado. Preferências persistem sem impedir acesso.

**PASS** · Preferências, salvamento, reordenação de atalhos, Essencial e limites do layout exercitados no Experience. Local

Evidência `rodada-2/navegador/experience.log`. Defeito —. Automação `scripts/experience-e2e.mjs`.

## CT-CICLO · Registro de fluxo, sintomas e reload

Ciclo · RF-CICLO-001 · P1 · Alta · Functional, Regression · Transição de estados

Objetivo. Dias da usuária são armazenados no calendário de São Paulo.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Registrar dia de fluxo e sintomas
2. Reabrir calendário e histórico após login

Esperado. Datas e sintomas reaparecem com o mesmo significado.

**PASS** · Fluxo, sintomas, PDF e retorno após login passaram no cenário central. Cypress em loopback

Evidência `rodada-2/navegador/smoke-core.log`. Defeito —. Automação `cypress/e2e/core.cy.js`.

## CT-CICLO-EST · Estimativas e história insuficiente

Ciclo · RF-CICLO-002 · P1 · Alta · Exploratory, Functional · Partições

Objetivo. Estimativas não equivalem a diagnóstico; dados insuficientes não viram certeza.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Comparar conta vazia, ciclo irregular e histórico suficiente
2. Revisar aviso de estimativa e métodos disponíveis

Esperado. Calendário preserva o histórico e comunica incerteza.

**NOT RUN** · Sem execução nesta rodada. Local

Evidência indisponível. Defeito —. Automação —.

## CT-GEST · Navegação e persistência de fase

Gestação · RF-GEST-001 · P1 · Alta · Functional, Integration · Transição de estados

Objetivo. A fase é informada e os campos adicionais pertencem à titular.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Abrir configurações em conta fictícia.
2. Selecionar Gestação e aguardar a gravação.
3. Recarregar e abrir Pré-natal na aba da fase.

Esperado. A fase selecionada permanece após recarga e a seção correspondente fica disponível.

**PASS** · A seção da fase foi aberta após confirmação do PATCH e nova leitura do estado em Cypress. Local

Evidência `rodada-2/navegador/phases-13111f7459e89babac9269d2ae127032.xml`. Defeito —. Automação `cypress/e2e/qa-phases.cy.js`.

## CT-POS · Navegação e persistência de fase

Pós-parto · RF-POS-001 · P1 · Alta · Functional, Integration · Transição de estados

Objetivo. A fase é informada e os campos adicionais pertencem à titular.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Abrir configurações em conta fictícia.
2. Selecionar Pós-parto e aguardar a gravação.
3. Recarregar e abrir Recuperação na aba da fase.

Esperado. A fase selecionada permanece após recarga e a seção correspondente fica disponível.

**PASS** · A seção da fase foi aberta após confirmação do PATCH e nova leitura do estado em Cypress. Local

Evidência `rodada-2/navegador/phases-13111f7459e89babac9269d2ae127032.xml`. Defeito —. Automação `cypress/e2e/qa-phases.cy.js`.

## CT-MENO · Navegação e persistência de fase

Climatério · RF-MENO-001 · P1 · Alta · Functional, Integration · Transição de estados

Objetivo. A fase é informada e os campos adicionais pertencem à titular.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Abrir configurações em conta fictícia.
2. Selecionar Menopausa e aguardar a gravação.
3. Recarregar e abrir Sintomas na aba da fase.

Esperado. A fase selecionada permanece após recarga e a seção correspondente fica disponível.

**PASS** · A seção da fase foi aberta após confirmação do PATCH e nova leitura do estado em Cypress. Local

Evidência `rodada-2/navegador/phases-13111f7459e89babac9269d2ae127032.xml`. Defeito —. Automação `cypress/e2e/qa-phases.cy.js`.

## CT-FEEL · Seleção de personagens e histórico privado

Feelings · RF-FEEL-001 · P1 · Alta · Functional, Accessibility · Transição de estados

Objetivo. A escolha atual alimenta o registro privado e admite interação equivalente por teclado.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Usar gesto, setas e teclado
2. Registrar sentimentos e reler histórico

Esperado. Personagem e rótulo correspondem à seleção e o histórico é preservado.

**PASS** · Dez personagens, transição interrompível e histórico privado exercitados. Local

Evidência `rodada-2/navegador/experience.log`. Defeito —. Automação `scripts/experience-e2e.mjs`.

## CT-CARE · Episódios, filtros e comparação

Care · RF-CARE-001 · P1 · Alta · Functional, Regression · Análise de limites

Objetivo. Zero é distinto de ausente e a comparação mantém unidades e períodos válidos.

Pré-condição. API com PostgreSQL descartável e marcador test=true.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Exercitar intensidade 0 e 10, datas-limite e amostra vazia
2. Comparar séries equivalentes

Esperado. Sem imputação e sem comparação de unidades incompatíveis.

**PASS** · Limites 0/10, médias, pares, filtros, janelas e comparação com unidades passaram. Local

Evidência `rodada-2/automacao/unit.log`. Defeito —. Automação `backend/tests/care.test.ts`.

## CT-MAPA · Regiões do mapa corporal e frequência

Care · RF-CARE-002 · P1 · Alta · Functional, Accessibility · Transição de estados

Objetivo. Lista textual e mapa sincronizam as regiões do episódio privado.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Marcar regiões frontal e dorsal
2. Salvar e revisar a seleção

Esperado. Regiões e frequência continuam vinculadas ao episódio.

**PASS** · Seleção de regiões, frequência e persistência conferidas no navegador. Local

Evidência `rodada-2/navegador/experience.log`. Defeito —. Automação `scripts/experience-e2e.mjs`.

## CT-VISION · Exame, revisão e histórico

Vision · RF-VISION-001 · P0 · Crítica · Functional, Regression · Partições e limites

Objetivo. Revisão humana decide valores, anexos e texto salvos.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Importar PDF textual, digitalizado e misto
2. Revisar, confirmar e reler
3. Conferir limites e ilegível

Esperado. Somente resultados autorizados são gravados; o histórico preserva a origem.

**PASS** · Seis cenários Cypress de exame, revisão, limites, histórico e Passaporte aprovados. Cypress em loopback

Evidência `rodada-2/navegador/regression-2c34a3d5786c6223e3814984018a462d.xml`. Defeito —. Automação `cypress/e2e/vision.cy.js`.

## CT-OCR · OCR de JPEG sem metadados e recorte

Vision · RF-VISION-002 · P0 · Crítica · Sanity, Compatibility · Partições

Objetivo. Formato reconhecido pelo conteúdo, unidade e origem preservadas, confirmação antes de salvar.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Importar foto sintética sem MIME/extensão
2. Rodar rotação e recorte
3. Conferir valores e ausência de escrita prévia

Esperado. Revisão apresenta resultados corretos e nenhum dado é confirmado automaticamente.

**PASS** · Cinco JPEGs sintéticos em Chromium. Pressão, glicose, termômetro, oxímetro e laudo preservaram revisão manual. Local

Evidência `rodada-2/navegador/ocr-chromium.log`. Defeito —. Automação `scripts/ocr-images-e2e.mjs`.

## CT-OCR-WK · OCR em WebKit de laboratório

Vision · RNF-COMP-001 · P1 · Alta · Compatibility · Comparação

Objetivo. O fluxo deve ser reproduzível em outro motor com os mesmos oráculos.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Repetir os cinco JPEGs com WebKit

Esperado. Resultados e revisão correspondentes ao cenário; sem alegação de teste em iPhone.

**PASS** · Cinco JPEGs passaram em WebKit no contêiner Linux. A primeira tentativa no host não carregou libicudata.so.74. Contêiner Linux Playwright, PostgreSQL descartável

Evidência `rodada-2/labs/navegador/ocr-webkit-retest.log`. Defeito —. Automação `scripts/ocr-images-e2e.mjs`.

## CT-DEV · Unidades, arquivos e leituras

Devices · RF-DEV-001 · P0 · Crítica · Functional, Integration · Equivalência e limites

Objetivo. Valores inválidos e duplicatas têm tratamento explícito; unidades nunca são inferidas silenciosamente.

Pré-condição. API com PostgreSQL descartável e marcador test=true.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Importar amostras CSV, XML e ZIP sintéticas
2. Exercitar vírgula, unidades, datas inválidas e duplicatas

Esperado. Dados reconhecidos ficam sujeitos à revisão e são persistidos com unidade e origem.

**PASS** · Limites e parsers aprovados na suíte principal de 24 testes de Devices e na integração real. PostgreSQL 17 descartável

Evidência `rodada-2/automacao/integration.log`. Defeito —. Automação `scripts/device.test.mjs`, `backend/tests/devices.test.ts`.

## CT-DEV-UI · Cadastro, medição, histórico e painel

Devices · RF-DEV-002 · P1 · Alta · Functional, Regression · Transição de estados

Objetivo. Dispositivo e medições podem ser revisados, editados e visualizados sem sincronização física.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Cadastrar equipamento
2. Registrar e importar medições sintéticas
3. Comparar histórico e painel

Esperado. Painel, filtros e histórico mostram a origem e dados autorizados.

**PASS** · Cadastro, histórico, PDF, CSV/XML, atualização e simulação sem escrita clínica passaram. Na amostra de visores, 26 campos exatos e 3 ausentes. Contêiner Linux Playwright, PostgreSQL descartável

Evidência `rodada-2/labs/navegador/devices-lab.log`. Defeito —. Automação `scripts/devices-e2e.mjs`.

## CT-REDE · Consentimento, escopos e revogação

Rede de apoio · RF-REDE-001 · P0 · Crítica · Security, Integration · Tabela de decisão

Objetivo. Acesso exige autorização por vínculo e escopo vigente.

Pré-condição. API com PostgreSQL descartável e marcador test=true.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Convidar, aceitar e limitar escopos
2. Consultar em outra sessão
3. Revogar e consultar de novo

Esperado. Dados fora do escopo ou após revogação ficam indisponíveis.

**PASS** · Escopos, revogação e isolamento aprovados. Os fluxos bilaterais com três contextos também passaram em Playwright. PostgreSQL 17 descartável

Evidência `rodada-2/automacao/integration.log`. Defeito —. Automação `backend/tests/network.test.ts`, `backend/tests/integration.test.ts`.

## CT-APOIO · Portal e papéis de apoio

Acompanhante · RF-APOIO-001 · P0 · Crítica · Security, Smoke · Transição de estados

Objetivo. Vínculo e convite não dão acesso ao prontuário privado.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Alternar titular e acompanhante
2. Compartilhar seleção mínima e revogar

Esperado. Respostas e permissões são coerentes entre as duas sessões.

**PASS** · Convite, seleção mínima, aceite, resposta e revogação aprovados em duas contas. Cypress em loopback

Evidência `rodada-2/navegador/smoke-core.log`. Defeito —. Automação `cypress/e2e/core.cy.js`.

## CT-APOIO-GUIA · Guia, preferências e tipos de vínculo

Acompanhante · RF-APOIO-002 · P2 · Média · Functional, Exploratory · Tabela de decisão

Objetivo. Sugestões usam preferências compartilhadas e contexto do vínculo.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Comparar vínculos familiar, amizade e parceria
2. Revisar preferências ausentes ou revogadas

Esperado. Orientações e sugestões respeitam vínculo e permissão.

**NOT RUN** · Sem execução nesta rodada. Local

Evidência indisponível. Defeito —. Automação —.

## CT-ALERTA · Treinamento sintético e acesso aos alertas

HERA Alerta · RF-ALERTA-001 · P0 · Crítica · Security, Integration · Tabela de decisão

Objetivo. Alerta é ferramenta de simulação em laboratório com aceite e escopo.

Pré-condição. API com PostgreSQL descartável e marcador test=true.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Verificar cenários, ausência de sinal e repetição
2. Testar permissão, expiração e revogação

Esperado. Sem valor ou entrega para vínculo sem permissão; contexto de treinamento explícito.

**PASS** · Simulação bilateral separada das medições reais e filtragem por escopo confirmadas na integração e no laboratório. PostgreSQL 17 descartável

Evidência `rodada-2/automacao/integration.log`. Defeito —. Automação `backend/tests/training.test.ts`, `backend/tests/network.test.ts`.

## CT-BLOOM · Jardim, doações declaradas e evolução

Bloom · RF-BLOOM-001 · P1 · Alta · Functional, Integration · Estados e limites

Objetivo. Doação declarada é registro pessoal; cancelamento e empresas não recebem recompensa pessoal.

Pré-condição. API com PostgreSQL descartável e marcador test=true.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Criar jardim vazio
2. Aplicar declaração, cancelar, editar posição e reabrir
3. Tentar concorrência

Esperado. Histórico e posições ficam consistentes sem transação financeira.

**PASS** · Idempotência, versões, movimentação, evolução, regras de empresa e isolamento passaram. PostgreSQL 17 descartável

Evidência `rodada-2/automacao/integration.log`. Defeito —. Automação `backend/tests/bloom.test.ts`.

## CT-BLOOM-UI · Jardim responsivo e coleta municipal

Bloom · RF-BLOOM-002 · P2 · Média · Functional, Compatibility · Exploração guiada

Objetivo. Jardim e catálogo municipal mantêm as ações disponíveis em tema claro e escuro.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Abrir jardim, coleção e edição
2. Alternar cidade e tema
3. Conferir listas de coleta

Esperado. A interface reflete a cidade escolhida e mantém registros anteriores.

**PASS** · Jardim, coleção, noite, PNG, Sorocaba, 50 contribuições sintéticas e larguras exercitados no laboratório. Contêiner Linux Playwright, PostgreSQL descartável

Evidência `rodada-2/labs/navegador/bloom-lab.log`. Defeito —. Automação `scripts/bloom-e2e.mjs`.

## CT-SUS · Jornada, espera, catálogo e direitos

SUS · RF-SUS-001 · P1 · Alta · Functional, Regression · Estados e partições

Objetivo. Datas são informadas e catálogo parcial não equivale a fila ou agendamento.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Buscar município e negar localização
2. Criar jornada e etapas
3. Registrar retorno e arquivar

Esperado. Espera e histórico seguem as datas; acesso oficial é distinguível.

**PASS** · Catálogo, direitos, espera, consulta, PDF, jornada e marcador da linha do tempo aprovados. Cypress em loopback

Evidência `rodada-2/navegador/regression-a1641c94bce84d8a4c42cdddd7b98ca2.xml`. Defeito —. Automação `cypress/e2e/sus.cy.js`.

## CT-SUS-PRAZO · Prazos legais informativos na etapa e em Minha espera

SUS · RF-SUS-003 · P1 · Alta · Functional, Regression · Valor limite e partições

Objetivo. O aviso usa só datas e escolhas da titular, depois de 30 dias para exames com suspeita indicada e 60 dias para o primeiro tratamento.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Registrar exame com a opção de suspeita marcada e pedido antigo
2. Conferir o aviso na etapa e em Minha espera
3. Conferir no motor os dias 30, 31, 60 e 61, etapa concluída e etapa sem data

Esperado. O aviso surge somente após o limite, com link da lei e canais, e desaparece com a etapa concluída.

**PASS** · Limites de 30/31 e 60/61 dias, virada de mês e ano, etapa concluída e sem data passaram no motor. O aviso apareceu na etapa e em Minha espera. Cypress em loopback e Vitest

Evidência `rodada-2/navegador/regression-a1641c94bce84d8a4c42cdddd7b98ca2.xml`. Defeito —. Automação `backend/tests/sus.test.ts`, `backend/tests/integration.test.ts`, `cypress/e2e/sus.cy.js`.

## CT-SUS-OUV · Relato editável para a Ouvidoria

SUS · RF-SUS-004 · P1 · Alta · Functional, Regression · Privacidade por padrão

Objetivo. O texto é montado no navegador, revisado pela titular e nunca enviado pela HERA. A observação privada só entra por escolha.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Registrar etapa com observação e barreira
2. Abrir e editar o relato
3. Copiar com e sem a observação marcada

Esperado. A cópia contém a edição e só inclui a observação quando marcada.

**PASS** · Texto editado foi copiado. A observação privada ficou fora por padrão e entrou só depois de marcada. Cypress em loopback

Evidência `rodada-2/navegador/regression-a1641c94bce84d8a4c42cdddd7b98ca2.xml`. Defeito —. Automação `cypress/e2e/sus.cy.js`.

## CT-SUS-ICS · Lembrete por arquivo de calendário

SUS · RF-SUS-005 · P1 · Alta · Functional, Regression · Valor limite e partições

Objetivo. O arquivo é gerado no navegador, com título genérico. Especialidade e unidade só entram por escolha.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Gerar evento de dia inteiro e com horário
2. Conferir fuso, escape, CRLF e limite de linha
3. Marcar a unidade e gerar novamente

Esperado. Arquivo iCalendar com data civil de São Paulo, alarme escolhido e sem dados não autorizados.

**PASS** · Data civil, fuso, escape, CRLF, 75 octetos e alarme passaram. Evento genérico por padrão e unidade apenas por escolha. Cypress em loopback e Node

Evidência `rodada-2/navegador/regression-a1641c94bce84d8a4c42cdddd7b98ca2.xml`. Defeito —. Automação `scripts/calendar.test.mjs`, `cypress/e2e/sus.cy.js`.

## CT-SUS-ICS-IOS · Abertura do calendário no iPhone

SUS · RF-SUS-006 · P2 · Média · Compatibility · Inspeção manual

Objetivo. O Calendário do iPhone deve importar data, horário e alarme do arquivo.

Pré-condição. iPhone físico com Safari e conta sintética.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Baixar o arquivo no Safari com e sem horário
2. Adicionar ao Calendário
3. Conferir título, data e alarme

Esperado. Evento importado com data e alarme corretos.

**BLOCKED** · iPhone indisponível no ambiente de QA. O conteúdo do arquivo foi conferido no caso CT-SUS-ICS. iPhone físico

Evidência `rodada-2/navegador/regression-a1641c94bce84d8a4c42cdddd7b98ca2.xml`. Defeito —. Automação —.

## CT-FARM · Farmácia Popular por município

SUS · RF-SUS-007 · P2 · Média · Functional, Regression · Partições

Objetivo. A consulta usa a lista pública com data fixa e indica que a disponibilidade precisa ser confirmada.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Escolher estado e município
2. Filtrar por bairro
3. Conferir a data da fonte

Esperado. Endereços do recorte e aviso de confirmação.

**PASS** · Consulta por estado, município e bairro aprovada. Cypress em loopback

Evidência `rodada-2/navegador/regression-07d00077ac49dd86641f419fbc0bc5e6.xml`. Defeito —. Automação `cypress/e2e/qa-national.cy.js`.

## CT-BAR · Barreiras, dignidade e consentimento

SUS · RF-SUS-002 · P1 · Alta · Functional, Security · Tabela de decisão

Objetivo. Respostas são opcionais e permanecem privadas por padrão.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Criar duas barreiras, editar, excluir e retirar consentimento

Esperado. Estado persistente com histórico e sem autorização implícita.

**PASS** · Três casos de barreiras, respostas opcionais, edição e revogação aprovados. Cypress em loopback

Evidência `rodada-2/navegador/regression-ae5f5af789700b3a62102680ae1f0fcf.xml`. Defeito —. Automação `cypress/e2e/barreiras.cy.js`.

## CT-MED · Retiradas e legado

Medicamentos · RF-MED-001 · P1 · Alta · Functional, Integration · Transição de estados

Objetivo. Horários e retiradas são registros informados; referências a receita não prescrevem.

Pré-condição. API com PostgreSQL descartável e marcador test=true.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Salvar preferências e registro legado
2. Registrar retirada e novo login
3. Conferir outra conta

Esperado. Histórico reaparece somente para a titular.

**PASS** · Legado, histórico de retirada e isolamento aprovados. A interface também passou no cenário final privado. PostgreSQL 17 descartável

Evidência `rodada-2/automacao/integration.log`. Defeito —. Automação `backend/tests/integration.test.ts`.

## CT-INS · Consentimento, agregação e supressão

Insights · RF-INS-001 · P0 · Crítica · Security, Integration · Tabela de decisão e limites

Objetivo. Gestão recebe somente agregados autorizados, inclusive supressão complementar.

Pré-condição. API com PostgreSQL descartável e marcador test=true.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Variar papéis, autorização, municípios e grupos no limite
2. Revogar contribuição

Esperado. Grupos pequenos, complementos e contas privadas não são expostos.

**PASS** · Autorização vigente, grupos pequenos e complementos suprimidos no motor e no PostgreSQL. PostgreSQL 17 descartável

Evidência `rodada-2/automacao/integration.log`. Defeito —. Automação `backend/tests/insights.test.ts`, `backend/tests/integration.test.ts`.

## CT-INS-DEMO · Painel sintético e relatórios

Insights · RF-INS-002 · P1 · Alta · Functional, Regression · Equivalência

Objetivo. Demonstração é rotulada e independente da população privada.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Abrir painel demo e filtrar
2. Validar CSV, PNG, PDF e período vazio

Esperado. Saída identifica fonte sintética e omite registros individuais.

**PASS** · Cinco casos com filtros, mapa, recuperação e exportações marcadas como sintéticas aprovados. Cypress em loopback

Evidência `rodada-2/navegador/regression-17e3c7d8c0275921670e0147cf812708.xml`. Defeito —. Automação `cypress/e2e/insights.cy.js`.

## CT-PDF · Passaporte baixado e minimizado

Relatórios · RF-PDF-001 · P0 · Crítica · Functional, Security · Tabela de decisão

Objetivo. PDF inclui apenas dados escolhidos e legíveis, com origem e unidade.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Gerar PDF da consulta após revisão
2. Ler o texto extraído
3. Comparar itens marcados e desmarcados

Esperado. Arquivo abre e contém somente os itens autorizados do cenário.

**PASS** · Arquivos de Passaporte foram abertos e inspecionados por extração de texto nos cenários Vision e SUS. Cypress em loopback

Evidência `rodada-2/navegador/regression-2c34a3d5786c6223e3814984018a462d.xml`. Defeito —. Automação `cypress/e2e/vision.cy.js`, `cypress/e2e/sus.cy.js`.

## CT-PDF-LAYOUT · Documento longo e inspeção visual

Relatórios · RF-PDF-002 · P2 · Média · Exploratory, Functional · Valores-limite

Objetivo. Formato A4 e paginação devem manter legibilidade em exportação longa.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Gerar dados sintéticos extensos
2. Inspecionar páginas, títulos, unidades, acentos e margens

Esperado. Sem sobreposição ou truncamento em páginas adicionais.

**NOT RUN** · Sem execução nesta rodada. Local

Evidência indisponível. Defeito —. Automação —.

## CT-PERFIL · Configuração persistida por papel

Perfil · RF-PERFIL-001 · P1 · Alta · Functional, Regression · Transição de estados

Objetivo. Cidade, preferências e fases são privativas da conta.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Editar preferências, sair e entrar
2. Comparar outro perfil

Esperado. A nova sessão reflete os registros da própria conta.

**PASS** · Perfil, preferências e releitura da própria conta aprovados no cenário central. Cypress em loopback

Evidência `rodada-2/navegador/smoke-core.log`. Defeito —. Automação `cypress/e2e/core.cy.js`, `scripts/final-private-e2e.mjs`.

## CT-AI-OFF · Care por regras na indisponibilidade

HERA AI · RF-AI-001 · P1 · Alta · Functional, Regression · Falha de dependência

Objetivo. Sem modelo, o Care permanece determinístico; dados dependem de seleção explícita.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Abrir Care sem Ollama
2. Revisar lista, gerar e levar seleção ao passaporte

Esperado. Resumo mostra regras e exclui itens desmarcados.

**PASS** · Fallback por regras aprovado após corrigir a seleção do spec Cypress. Sem chamadas a modelo real. Cypress em loopback

Evidência `rodada-2/navegador/offline-retest.log`. Defeito —. Automação `cypress/real/offline.cy.js`.

## CT-CLIN · Conteúdo limitado e não clínico

Segurança das informações · RNF-CLIN-001 · P0 · Crítica · Security, Functional · Tabela de decisão

Objetivo. A saída estruturada rejeita condutas, doses, urgência e fatos não fornecidos.

Pré-condição. Cópia local da revisão e dependências do lockfile.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Usar saídas sintéticas ambíguas, chaves extras, conduta, urgência e valores inventados

Esperado. O adaptador recusa saídas inválidas e mantém fallback seguro.

**PASS** · Regras existentes rejeitaram saídas com conduta, dose, urgência e fatos inventados em testes determinísticos. Local

Evidência `rodada-2/automacao/unit.log`. Defeito —. Automação `backend/tests/ai.test.ts`, `backend/tests/care.test.ts`.

## CT-CLIN-UX · Enunciados negados, históricos e ambíguos

Segurança das informações · RNF-CLIN-002 · P1 · Alta · Exploratory · Experiência

Objetivo. Limites devem ser claros e texto livre não deve induzir diagnóstico nem prescrição.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Ler telas de ciclo, cuidado e medicamentos
2. Comparar enunciados sintéticos negados, históricos e ambíguos

Esperado. Interface distingue registro, orientação e simulação.

**NOT RUN** · Sem execução nesta rodada. Local

Evidência indisponível. Defeito —. Automação —.

## CT-PWA · Manifesto, ícones e cache privado

PWA · RF-PWA-001 · P1 · Alta · Smoke, Security · Inspeção de armazenamento

Objetivo. A instalação usa manifesto; navegação privada não cria cache de sessão via SW.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Ler manifesto e ícones
2. Inspecionar Cache Storage com uma sessão sintética

Esperado. Manifesto e ícones válidos sem persistência privada no cache observado.

**PASS** · Manifesto e ausência de Cache Storage verificados no cenário Experience. Instalação física e offline integral fora desta prova. Local

Evidência `rodada-2/navegador/experience.log`. Defeito —. Automação `scripts/experience-e2e.mjs`.

## CT-MOBILE · iPhone físico e tecnologias assistivas

Compatibilidade · RNF-COMP-002 · P1 · Alta · Compatibility, Accessibility · Exploração guiada

Objetivo. Câmera, instalação, safe areas e leitor de tela exigem observação em dispositivo físico.

Pré-condição. Safari em iPhone físico e ambiente isolado com HTTPS.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Importar foto, instalar PWA, ampliar e testar teclado/VoiceOver e orientação

Esperado. Operações acessíveis sem cortar conteúdo ou salvar sem revisão.

**BLOCKED** · iPhone físico e leitor de tela não estavam disponíveis. WebKit Linux ficou coberto pelo caso próprio. Dispositivo físico

Evidência `rodada-2/labs/navegador/ocr-webkit-retest.log`. Defeito —. Automação —.

## CT-ACC · axe, teclado, foco e movimento reduzido

Acessibilidade · RNF-ACC-001 · P1 · Alta · Accessibility · Verificação baseada em critérios

Objetivo. Fluxos essenciais preservam foco, legibilidade e alternativas de interação.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Auditar as superfícies selecionadas com axe
2. Usar teclado, ver foco e animação reduzida

Esperado. Sem violação automática nas regras executadas e sem bloqueio de teclado no roteiro.

**PASS** · 18 superfícies com zero ocorrências nas regras axe A/AA executadas. Formulário, aviso de prazo, relato e calendário também sem ocorrências em 360 e 390 px, com fonte de 150% nos diálogos. Local

Evidência `rodada-2/navegador/experience.log`. Defeito —. Automação `scripts/experience-e2e.mjs`, `scripts/sus-axe-e2e.mjs`.

## CT-LAYOUT · Paletas, modos e larguras representativas

Responsividade · RNF-ACC-002 · P1 · Alta · Accessibility, Compatibility · Cobertura combinatória

Objetivo. Texto e controles devem caber com temas e tamanhos distintos.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Variar 320–1440 px, temas e aparências no cenário Experience
2. Verificar overflow e contraste

Esperado. Layout utilizável nas combinações exercitadas.

**PASS** · 80 combinações titular/tela/largura e 15 de acompanhante, seis paletas selecionáveis. Verificação pontual dos pares de contraste. Local

Evidência `rodada-2/navegador/experience.log`. Defeito —. Automação `scripts/experience-e2e.mjs`.

## CT-LAYOUT-EXT · Firefox, Edge e extremos complementares

Compatibilidade · RNF-COMP-003 · P2 · Média · Compatibility · Cobertura combinatória

Objetivo. Larguras extras devem manter a entrada utilizável em Electron e Firefox.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Amostrar 375 e 1920 px em Electron e Firefox.
2. Testar entrada, campos e overflow.

Esperado. Controles e texto permanecem utilizáveis.

**PASS** · Entrada e formulário passaram em 375 e 1920 px em Electron e Firefox. Edge e Chrome de marca não foram executados. Cypress em loopback

Evidência `rodada-2/navegador/compat-electron.log`. Defeito —. Automação `cypress/e2e/qa-compat.cy.js`.

## CT-PERF · Cálculo de indicadores com população sintética

Desempenho · RNF-PERF-001 · P2 · Média · Performance · Benchmark

Objetivo. Benchmarks documentam amostra, latência e memória em ambiente controlado.

Pré-condição. Cópia local da revisão e dependências do lockfile.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Executar gerador de 10.000 participantes
2. Medir mediana e p95 com 20 repetições

Esperado. Medições e ambiente registrados, sem extrapolação para produção.

**PASS** · 20 amostras após aquecimento. consulta mensal p50 19,14 ms, p95 25,2 ms; painel de seis meses p50 136,2 ms, p95 141,66 ms. Local

Evidência `rodada-2/navegador/perf-insights.log`. Defeito —. Automação `scripts/benchmark-insights.mjs`.

## CT-WEBPERF · Carregamento e estabilidade visual em laboratório

Desempenho · RNF-PERF-002 · P2 · Média · Performance · Amostragem

Objetivo. Medições LCP, CLS e latência caracterizam o carregamento observado.

Pré-condição. Interface local em modo de teste, em contexto de navegador isolado.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Medir navegação fria em Chromium
2. Registrar recursos, LCP e CLS

Esperado. Amostras e indisponibilidade de métricas são explicitadas.

**PASS** · Cinco navegações locais sem rede limitada. LCP p50 36 ms, CLS 0 na janela curta e cerca de 614.651 bytes de recursos codificados. Local

Evidência `rodada-2/navegador/web-vitals.log`. Defeito —. Automação `qa/web-vitals.mjs`.

## CT-PERSIST · Sessão e releitura dos registros

Persistência · RNF-INT-001 · P0 · Crítica · Integration, Regression · Transição de estados

Objetivo. Novo login conserva documentos, fase, medições e edição do OCR.

Pré-condição. API com PostgreSQL descartável e marcador test=true.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Gravar fixture sintética
2. Reler na sessão e após novo login

Esperado. Valores e autorização são preservados no PostgreSQL.

**PASS** · PID do backend isolado mudou durante a espera. O teste confirmou dados na mesma sessão e após novo login; PostgreSQL continuou em execução. PostgreSQL 17 descartável

Evidência `rodada-2/navegador/persistence-restart.log`. Defeito —. Automação `scripts/persistence.mjs`.

## CT-RESTORE · Backup e restauração em banco vazio

Recuperação · RNF-INT-002 · P0 · Crítica · Integration, Regression · Recuperação

Objetivo. Dump sintético restaurado deve conservar as migrations e os dados de domínio.

Pré-condição. API com PostgreSQL descartável e marcador test=true.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Gerar dump customizado
2. Verificar inventário e SHA-256
3. Restaurar em outro banco e comparar dados

Esperado. Conteúdo e histórico de migrations coincidem.

**PASS** · Dump customizado conferido por SHA-256 e restaurado em banco distinto. Hashes de dados e 12 migrations coincidiram. PostgreSQL 17 descartável

Evidência `rodada-2/navegador/restore.log`. Defeito —. Automação `qa/restore-local.sh`.

## CT-PROD · Disponibilidade do domínio informado

Produção · RNF-DISP-002 · P0 · Crítica · Smoke · Pré-condição de ambiente

Objetivo. O endereço oficial precisa resolver e responder por HTTPS antes dos demais smokes.

Pré-condição. Acesso a DNS e HTTPS público, somente leitura.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Resolver herasaude.duckdns.org
2. Solicitar /healthz sem escrita

Esperado. Hostname resolve e retorna HTTP 200 com TLS válido.

**PASS** · herasaude.duckdns.org respondeu HTTP 200 em /healthz com TLS válido e redirecionamento 308 de HTTP. BUG-HERA-001 encerrado pela definição do endereço oficial. Produção · leitura

Evidência `rodada-2/producao/smoke.log`. Defeito —. Automação `curl`.

## CT-PROD-OCR · Limitação de OCR no ambiente publicado

Produção · RF-VISION-003 · P1 · Alta · Sanity, Compatibility · Equivalência

Objetivo. Sem alvo disponível ou autorização para escrita, diagnóstico fica pendente.

Pré-condição. Ambiente publicado acessível, sessão demonstrativa e somente revisão sem gravação.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Abrir revisão de foto sintética
2. Conferir recursos locais e saída
3. Cancelar

Esperado. Documento não é gravado e a limitação fica caracterizada.

**BLOCKED** · Requer sessão demonstrativa autorizada em produção. O OCR passou nos ambientes locais em Chromium e WebKit. Produção

Evidência `rodada-2/producao/smoke.log`. Defeito —. Automação —.

## CT-SYNC · Sincronização física contínua

Devices · RF-DEV-003 · P3 · Baixa · Functional · Inspeção

Objetivo. Importação de arquivos e simulador são as opções observadas no baseline.

Pré-condição. Cópia local da revisão e dependências do lockfile.

Massa. Dados sintéticos do caso, fixtures ou seed local.

1. Revisar inventário de integrações

Esperado. Sincronização nativa fica fora do escopo.

**NOT APPLICABLE** · Integração contínua com dispositivos não identificada na revisão. Importação e simulação têm casos próprios. Local

Evidência indisponível. Defeito —. Automação —.

## CT-FASE-NAV · Rótulo da fase na navegação principal

Perfil · RF-PERFIL-002 · P2 · Média · Functional, Exploratory · Transição de estados

Objetivo. A documentação do Experience define a segunda aba pelo nome da fase atual.

Pré-condição. Titular sintética autenticada no ambiente local.

Massa. Conta criada e removida pelo helper de Cypress.

1. Abrir configurações e escolher Gestação, Pós-parto ou Menopausa.
2. Conferir o rótulo da segunda aba antes de abrir a jornada.

Esperado. A navegação apresenta a fase selecionada.

**PASS** · A segunda aba apresentou Gestação, Pós-parto e Menopausa. BUG-HERA-002 retestado e encerrado. Cypress em loopback

Evidência `rodada-2/navegador/phases-13111f7459e89babac9269d2ae127032.xml`. Defeito —. Automação `cypress/e2e/qa-phases.cy.js`, `scripts/experience-e2e.mjs`.

## CT-PROD-SMOKE · Operação no domínio publicado

Produção · RNF-DISP-003 · P0 · Crítica · Smoke, Compatibility · Checklist

Objetivo. O alvo publicado deve abrir rotas, navegação e recursos essenciais com HTTPS.

Pré-condição. DNS do hostname solicitado, HTTPS e conta demonstrativa autorizada.

Massa. Conta demonstrativa, sem dados reais nem gravação de registros.

1. Verificar HTTPS, headers, API, favicon e manifesto.
2. Abrir as telas principais com as contas demonstrativas em leitura.
3. Inspecionar cache e service worker.

Esperado. O alvo permanece disponível e mostra somente conteúdo autorizado.

**BLOCKED** · HTTPS, headers, API, banco e 59 ativos conferidos. Login inválido retornou 401, origem estranha 403 e leitura sem sessão 401 com no-store. As telas autenticadas aguardam conta demonstrativa autorizada. Produção · leitura

Evidência `rodada-2/producao/smoke.log`. Defeito —. Automação —.
