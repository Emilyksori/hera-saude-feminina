# Resultados de QA · HERA Experience

Executado em 20/12/2026 com Node 24.19.0, PostgreSQL 17, Chromium 161 e Cypress Electron, em loopback e com contas fictícias.

| Verificação | Resultado final |
| --- | --- |
| Instalação, setup, build, lint e tipos | Aprovados. |
| Testes sem banco | 124 aprovados entre servidor estático, parser de dispositivos e Vitest. |
| Integrações PostgreSQL | 100 aprovadas. 12 migrations aplicadas em cada um dos dois bancos de QA. |
| Cypress | 28 cenários de Core, Vision, SUS, Barreiras, Insights, Care e IA, mais os dois cenários de IA local real e sem Ollama. |
| Playwright Experience | 40 combinações de rota e largura da titular, 15 de acompanhante, 24 variantes de contraste. Registro de sentimentos, localização de sintomas, PWA e hover. |
| axe-core | Sem violações nas regras WCAG A/AA executadas para login, início, ciclo, Bloom, Devices, exames, apoio, perfil, passaporte, SUS, Care e início de acompanhante. |
| Playwright Bloom e Devices | Aprovados, incluindo OCR local, importação, revisão, gráficos, Canvas, inventário e isolamento entre contas. Em visores sintéticos, 26 campos exatos e 3 em branco para revisão por reflexo. |
| Playwright Support e HERA Alerta | Aprovados com consentimento, revogação, troca de titular, simulação bilateral e assistência. |
| Persistência | Aprovada após reinício do PostgreSQL de teste, na sessão original e após novo login. |
| Arquivos servidos | 51 arquivos comparados com o disco, incluindo manifesto, ícones, imagem e scripts de Experience. |

Na amostra automatizada de Devices, o carregamento inicial registrado foi de 54 ms e o parse sintético ficou em 70 ms para CSV e 68 ms para XML. No cenário de Support, o evento simulado apareceu em cerca de 3,9 s e o retorno de assistência em 815 ms, com polling. São observações locais de uma execução.

O driver PostgreSQL emitiu aviso de depreciação sobre consultas simultâneas no mesmo cliente durante as integrações. O roteiro em iPhone físico, incluindo Safari, VoiceOver, câmera, importação diretamente do Saúde e instalação no aparelho, segue pendente. A verificação estática do manifesto não cobre o menu do sistema móvel.

## Inspeção e evidências

- [Capturas anteriores](antes/)
- [Boas-vindas desktop](depois/boas-vindas-desktop.png) e [boas-vindas móvel](depois/boas-vindas-390.png)
- [Login desktop](depois/login-desktop.png) e [login móvel](depois/login-390.png)
- [Titular desktop](depois/titular-desktop-cereja.png) e [titular móvel](depois/titular-390-cereja.png)
- [Acompanhante desktop](depois/acompanhante-desktop.png) e [acompanhante móvel](depois/acompanhante-390.png)
- [Modo Essencial](depois/essencial-390.png) e [mapa corporal](depois/mapa-corporal.png)
- [Temas](depois/galeria-temas.png) e [personagens](depois/galeria-feelings.png)
- [Achados e correções](../../docs/casos_de_teste_hera_experience.md)

## Revisão da navegação e dos movimentos

O Playwright validou o carregamento com respostas controladas, os dez gestos do Feelings e a preferência de movimento reduzido. O menu de conta foi verificado em 360, 390, 768, 1120, 1121 e 1440 px. O Insights foi conferido com o menu aberto e fechado a 721 px, incluindo Escape e escolha de seção. A auditoria automatizada final ficou sem violações nas telas verificadas.

Nesta revisão passaram 124 testes sem banco, 100 integrações num banco isolado e os 28 cenários regulares do Cypress. A suíte de IA simulada passou em uma execução dedicada depois que o lote anterior atingiu o limite normal de requisições.

- [Carregamento inicial](depois/carregamento-inicial.png)
- [Menu da conta a 390 px](depois/menu-da-conta-390.png)
- [Seções do Insights a 721 px](depois/insights-secoes-721.png)

## Transições de tela

O Playwright conferiu a marca animada na abertura, a entrada do login e do cadastro, o avanço de etapa e o retorno com movimento reduzido. A ilustração conservou largura, altura e posição entre login e cadastro a 1000 × 760 px. O mesmo teste verificou a animação de entrada nas 40 combinações de rotas e larguras, além da seleção de seção no Insights. A regressão Core do Cypress aprovou cadastro, login, troca de conta e revogação.

- [Marca HERA na abertura](depois/carregamento-inicial.png)
- [Cadastro em 390 px](depois/cadastro-390.png)

## Retorno à estrutura de HERA Devices

O Início voltou a reunir Passaporte, fase atual, atalhos, apoio, resumos do diário e medições. A titular voltou a ter acesso direto a Início, fase atual, SUS, Exames e Bloom. O Playwright confirmou a troca da aba de Ciclo para Gestação, os acessos ao perfil e ao apoio e o encaixe das barras em oito larguras.

Na revisão passaram 124 testes sem banco, 100 integrações PostgreSQL, 28 cenários Cypress e 51 comparações de arquivos servidos. O axe-core passou nas telas auditadas. O Playwright verificou 24 variantes de contraste e as transições, incluindo a abertura com a marca HERA e a entrada do login e do cadastro. As suítes de Bloom, Devices e Support também passaram, incluindo o compartilhamento de medições entre contas fictícias e a revogação do acesso.

- [Início desktop](depois/titular-desktop-cereja.png) e [Início a 390 px](depois/titular-390-cereja.png)
- [Perfil e configurações a 390 px](depois/perfil-390.png)
