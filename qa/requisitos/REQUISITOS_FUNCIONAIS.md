# Requisitos funcionais

| ID | Módulo | Regra | Implementação |
| --- | --- | --- | --- |
| RF-AUTH-001 | Autenticação | Conta nasce vazia, recuperação usa token uma vez e sessões antigas são encerradas. | IMPLEMENTADO |
| RF-AUTH-002 | Autenticação | A entrada da titular e do acompanhante deve respeitar o perfil da conta. | IMPLEMENTADO |
| RF-AUTH-003 | Autenticação | Formato de e-mail, senha, duplicidade e mensagens devem guiar a usuária. | IMPLEMENTADO |
| RF-DASH-001 | Dashboard | A titular controla ordem e exibição; modos mantêm acesso a tarefas essenciais. | IMPLEMENTADO |
| RF-CICLO-001 | Ciclo | Dias da usuária são armazenados no calendário de São Paulo. | IMPLEMENTADO |
| RF-CICLO-002 | Ciclo | Estimativas não equivalem a diagnóstico; dados insuficientes não viram certeza. | IMPLEMENTADO |
| RF-GEST-001 | Gestação | A fase é informada e os campos adicionais pertencem à titular. | IMPLEMENTADO |
| RF-POS-001 | Pós-parto | A fase é informada e os campos adicionais pertencem à titular. | IMPLEMENTADO |
| RF-MENO-001 | Climatério | A fase é informada e os campos adicionais pertencem à titular. | IMPLEMENTADO |
| RF-FEEL-001 | Feelings | A escolha atual alimenta o registro privado e admite interação equivalente por teclado. | IMPLEMENTADO |
| RF-CARE-001 | Care | Zero é distinto de ausente e a comparação mantém unidades e períodos válidos. | IMPLEMENTADO |
| RF-CARE-002 | Care | Lista textual e mapa sincronizam as regiões do episódio privado. | IMPLEMENTADO |
| RF-VISION-001 | Vision | Revisão humana decide valores, anexos e texto salvos. | IMPLEMENTADO |
| RF-VISION-002 | Vision | Formato reconhecido pelo conteúdo, unidade e origem preservadas, confirmação antes de salvar. | IMPLEMENTADO |
| RF-DEV-001 | Devices | Valores inválidos e duplicatas têm tratamento explícito; unidades nunca são inferidas silenciosamente. | IMPLEMENTADO |
| RF-DEV-002 | Devices | Dispositivo e medições podem ser revisados, editados e visualizados sem sincronização física. | IMPLEMENTADO |
| RF-REDE-001 | Rede de apoio | Acesso exige autorização por vínculo e escopo vigente. | IMPLEMENTADO |
| RF-APOIO-001 | Acompanhante | Vínculo e convite não dão acesso ao prontuário privado. | IMPLEMENTADO |
| RF-APOIO-002 | Acompanhante | Sugestões usam preferências compartilhadas e contexto do vínculo. | IMPLEMENTADO |
| RF-ALERTA-001 | HERA Alerta | Alerta é ferramenta de simulação em laboratório com aceite e escopo. | SIMULADO |
| RF-BLOOM-001 | Bloom | Doação declarada é registro pessoal; cancelamento e empresas não recebem recompensa pessoal. | IMPLEMENTADO |
| RF-BLOOM-002 | Bloom | Jardim e catálogo municipal mantêm as ações disponíveis em tema claro e escuro. | IMPLEMENTADO |
| RF-SUS-001 | SUS | Datas são informadas e catálogo parcial não equivale a fila ou agendamento. | IMPLEMENTADO |
| RF-SUS-003 | SUS | O aviso usa só datas e escolhas da titular, depois de 30 dias para exames com suspeita indicada e 60 dias para o primeiro tratamento. | IMPLEMENTADO |
| RF-SUS-004 | SUS | O texto é montado no navegador, revisado pela titular e nunca enviado pela HERA. A observação privada só entra por escolha. | IMPLEMENTADO |
| RF-SUS-005 | SUS | O arquivo é gerado no navegador, com título genérico. Especialidade e unidade só entram por escolha. | IMPLEMENTADO |
| RF-SUS-006 | SUS | O Calendário do iPhone deve importar data, horário e alarme do arquivo. | IMPLEMENTADO |
| RF-SUS-007 | SUS | A consulta usa a lista pública com data fixa e indica que a disponibilidade precisa ser confirmada. | IMPLEMENTADO |
| RF-SUS-002 | SUS | Respostas são opcionais e permanecem privadas por padrão. | IMPLEMENTADO |
| RF-MED-001 | Medicamentos | Horários e retiradas são registros informados; referências a receita não prescrevem. | IMPLEMENTADO |
| RF-INS-001 | Insights | Gestão recebe somente agregados autorizados, inclusive supressão complementar. | IMPLEMENTADO |
| RF-INS-002 | Insights | Demonstração é rotulada e independente da população privada. | SIMULADO |
| RF-PDF-001 | Relatórios | PDF inclui apenas dados escolhidos e legíveis, com origem e unidade. | IMPLEMENTADO |
| RF-PDF-002 | Relatórios | Formato A4 e paginação devem manter legibilidade em exportação longa. | PARCIAL |
| RF-PERFIL-001 | Perfil | Cidade, preferências e fases são privativas da conta. | IMPLEMENTADO |
| RF-AI-001 | HERA AI | Sem modelo, o Care permanece determinístico; dados dependem de seleção explícita. | PARCIAL |
| RF-PWA-001 | PWA | A instalação usa manifesto; navegação privada não cria cache de sessão via SW. | PARCIAL |
| RF-VISION-003 | Produção | Sem alvo disponível ou autorização para escrita, diagnóstico fica pendente. | PARCIAL |
| RF-DEV-003 | Devices | Importação de arquivos e simulador são as opções observadas no baseline. | PLANEJADO |
| RF-PERFIL-002 | Perfil | A documentação do Experience define a segunda aba pelo nome da fase atual. | PARCIAL |
