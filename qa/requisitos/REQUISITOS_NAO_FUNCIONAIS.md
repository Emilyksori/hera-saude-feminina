# Requisitos não funcionais

| ID | Módulo | Regra | Implementação |
| --- | --- | --- | --- |
| RNF-MAN-001 | Engenharia | As verificações básicas devem concluir com Node 24. | IMPLEMENTADO |
| RNF-DISP-001 | Infraestrutura | Interface e API devem sinalizar disponibilidade. | IMPLEMENTADO |
| RNF-SEG-001 | Segurança | API valida sessão, titularidade e origem das gravações. | IMPLEMENTADO |
| RNF-SEG-002 | Segurança | Dependências ou arquivos públicos não devem expor segredos ou dados privados. | IMPLEMENTADO |
| RNF-COMP-001 | Vision | O fluxo deve ser reproduzível em outro motor com os mesmos oráculos. | IMPLEMENTADO |
| RNF-CLIN-001 | Segurança das informações | A saída estruturada rejeita condutas, doses, urgência e fatos não fornecidos. | IMPLEMENTADO |
| RNF-CLIN-002 | Segurança das informações | Limites devem ser claros e texto livre não deve induzir diagnóstico nem prescrição. | IMPLEMENTADO |
| RNF-COMP-002 | Compatibilidade | Câmera, instalação, safe areas e leitor de tela exigem observação em dispositivo físico. | PARCIAL |
| RNF-ACC-001 | Acessibilidade | Fluxos essenciais preservam foco, legibilidade e alternativas de interação. | IMPLEMENTADO |
| RNF-ACC-002 | Responsividade | Texto e controles devem caber com temas e tamanhos distintos. | IMPLEMENTADO |
| RNF-COMP-003 | Compatibilidade | Larguras extras devem manter a entrada utilizável em Electron e Firefox. | IMPLEMENTADO |
| RNF-PERF-001 | Desempenho | Benchmarks documentam amostra, latência e memória em ambiente controlado. | IMPLEMENTADO |
| RNF-PERF-002 | Desempenho | Medições LCP, CLS e latência caracterizam o carregamento observado. | IMPLEMENTADO |
| RNF-INT-001 | Persistência | Novo login conserva documentos, fase, medições e edição do OCR. | IMPLEMENTADO |
| RNF-INT-002 | Recuperação | Dump sintético restaurado deve conservar as migrations e os dados de domínio. | IMPLEMENTADO |
| RNF-DISP-002 | Produção | Hostname solicitado precisa resolver e responder por HTTPS antes dos demais smokes. | IMPLEMENTADO |
| RNF-DISP-003 | Produção | O alvo publicado deve abrir rotas, navegação e recursos essenciais com HTTPS. | IMPLEMENTADO |
