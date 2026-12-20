# HERA Devices · saúde conectada e acessível

Seus aparelhos. Sua saúde. Tudo em um só lugar.

Na conta titular, use o atalho Dispositivos no Início. No início, Meus indicadores também dá acesso ao histórico ou ao primeiro registro. Uma conta nova não possui aparelhos nem valores. As imagens de catálogo ilustram os aparelhos. Não indicam conexão nem representam leituras da conta.

## Escopo e arquitetura

O script clássico community.js carrega devices.js sob demanda. A tela tem Visão geral, Meus aparelhos, Escanear, Histórico e Importar dados. No catálogo há relógio, anel, glicosímetro, sensor de glicose, medidor de pressão, balança, oxímetro, termômetro e aparelho personalizado. A ilustração acompanha a categoria. Defina fabricante, modelo, nome, método habitual, indicadores, notas e favorito. Arquivar bloqueia novos vínculos ao aparelho, mas preserva as leituras. Os registros anteriores do diário ficam disponíveis para consulta. Eles não são copiados para o novo painel.

O servidor Fastify grava dados privados de USER. User.devicePanel concentra até 100 aparelhos, a ordem dos cartões e as últimas 100 chaves. User.deviceRevision protege alterações concorrentes. DeviceReading registra o evento, com dados originais em JSON, histórico, hora do servidor e marca de retirada. Uma leitura de pressão tem sistólica, diastólica e pulso opcional no mesmo UUID. Excluir na interface tira a leitura de circulação e conserva a trilha privada. Os detalhes mostram correções anteriores. A exclusão da própria conta segue a regra de cascata. Consulte [API](API.md).

O diário mantém o formato das etapas anteriores. As novas medições ficam fora de Insights, Bloom, IA generativa e alertas clínicos. Não existe conexão Bluetooth, HealthKit ao vivo, bateria simulada na área normal ou sensor hormonal disponível. Não é um serviço de monitoramento.

## Acompanhamento e consentimento

- Personalizar permite exibir favoritos no início, esconder, ordenar e restaurar. Colesterol usa somente exames, com identificação e data.
- O gráfico usa valores originais por unidade, indicador e estágio. Barras representam passos e distância. A pressão tem pontos unidos na mesma leitura. O sono mostra intervalos quando há fim. Séries com mesma origem e aparelho podem ligar amostras próximas em até uma hora. Use a lista para abrir um ponto pelo teclado. A cor identifica a origem e o texto a repete.
- O atalho do Care abre a análise descritiva. O servidor usa a janela anterior do motor Care quando há data inicial e indicador. Média, mediana, extremos e frequência refletem a página de até 500 leituras. Reduza o período para comparar o conjunto inteiro. Não há interpretação causal, análise automática de sintomas ou cálculo de energia.
- O Passaporte acessível pela Jornada SUS ou pela central só recebe leituras marcadas. Observações exigem nova escolha por registro. Revise o texto antes de baixar. Para uma série simples homogênea e não negativa, pode substituir o gráfico de episódios por até 12 leituras selecionadas. A pressão agrupada aparece como texto. Não há vínculo automático com uma consulta.
- Em Apoio → Permissões, última leitura e anteriores são autorizações independentes por indicador e vínculo. A janela das anteriores omite a última se esta estiver privada. As autorizações incluem registros futuros enquanto vigentes. Limite de 20 retornados por indicador. A projeção contém indicador, valor, unidade, estágio de sono se houver, data, horário e modalidade. Não inclui fabricante, identificador, pulso anexo à pressão, notas, contexto, arquivos ou foto. Registre pulso separado para compartilhá-lo. Ajuda manual e Alerta continuam com consentimentos próprios. A API revalida em cada consulta. A tela aberta acompanha mudanças no próximo ciclo de atualização da rede. Não há como recolher cópias já vistas.

## Execução local

Use Node 24. Em checkout novo, execute `npm ci` e `npm run setup` conforme o README. Na máquina já preparada, `docker compose up -d --wait` inicia desenvolvimento em http://localhost:3000. Para imagens anteriores à migration, faça backup, confira a origem e reconstrua com `docker compose up -d --build --wait`. Não use reset. O script `npm run lab:devices` prepara a pilha exclusiva na porta 3500. Preserve as portas 3300 e 3400. O laboratório só aparece em teste fora de produção, com a origem exata http://localhost:3500 e HERA_DEVICES_LAB=1.

O simulador fica em memória e conserva até 60 amostras por sessão. Iniciar, pausar, continuar, encerrar, limpar, intervalo e cenários são controles locais. Sair descarta a sessão e ocultar a aba pausa. Uma falha ou leitura antiga não é apresentada como atual. Somente um envio explícito no cenário do sensor usa network/training do HERA Alerta. Não há disparo a partir de CSV, XML, foto, diário ou medição manual. Encerrar uma sessão local não encerra um evento já enviado. Encerre esse evento em Apoio.

## Roteiros independentes para a banca

Use contas de teste vazias em 3500 e somente [arquivos sintéticos](../qa/fixtures/hera-devices/).

1. **Inclusão digital**. Cadastre um medidor de pressão. Em Escanear, escolha pressao.png. Confira os campos no visor, escolha hora passada, confirme a revisão e a medição. Veja a última leitura, personalize o início e abra Histórico. No Passaporte marque a leitura, deixe notas privadas desmarcadas, revise e baixe.
2. **Histórico**. Importe export.xml, selecione 30 dias durante o hackathon ou 01 a 13/12/2026 em outra data. Filtre Frequência cardíaca, confira as fontes, selecione as três linhas e confirme. Abra Care → Analisar indicadores dos aparelhos e filtre o mesmo período. Repita o arquivo para ver as duplicatas.
3. **Sensor virtual**. Use dois contextos de navegador. Entre com titular e acompanhante sintéticos. Faça convite, aceite e confirme a identidade. Autorize alertas demonstrativos e glicose do laboratório. Ofereça e aceite a sessão em Apoio. Em Dispositivos → Laboratório inicie o sensor e selecione 48 mg/dL. Confirme o participante e envie o cenário. Na outra sessão confirme assistência. Confira o retorno na titular. Revogue glicose e, se usado, o escopo da última leitura, depois o vínculo. Verifique a retirada dos valores. Nenhum atendimento externo é acionado.

## Limites e evolução

Prioridades futuras incluem captura validada em iPhone e aparelhos físicos, imagem própria no cadastro, importação por mais formatos, melhor conciliação de fontes, página de comparação ampliada e vínculo explícito com uma etapa SUS. O aplicativo não interpreta condições clínicas. Veja [Vision](HERA_VISION_DEVICES.md), [Importação](IMPORTACAO_SAUDE.md), [QA](../qa/docs/casos_de_teste_hera_devices.md) e [testes](TESTES.md).
