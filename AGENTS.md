# HERA Além do Ciclo

Aplicação de demonstração do Hackathon Tech Girls, em português brasileiro. Preserve a experiência aprovada no celular e a jornada da usuária do SUS. Mantenha os dados fictícios e as limitações do protótipo visíveis. Não solicite segredos no chat.

## Código

- public/index.html carrega app.js, sus.js, visao.js e gestao.js nessa ordem. Compartilham escopo global. gestao.js inicia a interface.
- public/app.js cuida do diário, temas, ciclo, perfil, acompanhante, dispositivos, Bloom e PDF. public/sus.js amplia a jornada e o passaporte. public/visao.js usa OCR local com recursos de public/ocr. Preserve as licenças.
- public/gestao.js contém indicadores simulados separados dos registros pessoais. Não use dados reais no painel.
- public/style.css concentra os estilos. Preserve as quatro paletas e as larguras de 360 e 390 px.
- O cenário de 17/12/2026 é intencional. Mantenha datas e dados de teste coerentes.
- Só public/ contém arquivos públicos. Nunca inclua dados pessoais, credenciais ou tokens nessa pasta. O servidor scripts/serve.mjs serve arquivos de primeiro nível e ocr/. Ajuste sua lista de caminhos e os testes se criar outros diretórios.

## Execução

Node 22 ou superior. npm test executa testes HTTP e de sintaxe. npm run dev abre o servidor local em http://127.0.0.1:3000. Em outro terminal rode npm run verificar. Não há dependências npm obrigatórias.

Faça alterações pequenas e verificáveis. Confira manualmente o fluxo em README.md e resuma o que não conseguiu testar. Preserve o Dockerfile na raiz, a porta interna 3000 e /healthz. A entrega é na VPS da HostGator. Não faça deploy externo nem altere DNS por conta própria. Não implemente diagnóstico ou triagem automática sem validação clínica.
