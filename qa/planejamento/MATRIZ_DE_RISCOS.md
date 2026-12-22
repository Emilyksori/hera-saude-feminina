# Riscos

Probabilidade (P) e impacto (I) em escala de 1 a 4. Produto 12–16 crítico, 8–11 alto, 4–7 médio e 1–3 baixo. A pontuação é uma priorização qualitativa de QA.

| Risco | P | I | Classe | Verificação |
| --- | --- | --- | --- | --- |
| Exposição, acesso cruzado ou privilégio indevido | 3 | 4 | Crítico | CT-SEG, CT-REDE, CT-INS |
| Consentimento ou revogação com dados ainda acessíveis | 3 | 4 | Crítico | CT-REDE, CT-APOIO, CT-INS |
| Perda por persistência, concorrência ou migration | 3 | 4 | Crítico | CT-PERSIST, CT-RESTORE, CT-SEG |
| Sessão inválida e recuperação mal aplicada | 3 | 4 | Crítico | CT-AUTH, CT-SEG |
| Medição, unidade ou OCR incorretos aceitos sem revisão | 3 | 4 | Crítico | CT-OCR, CT-DEV, CT-CLIN |
| Alerta fictício percebido como serviço real | 3 | 4 | Crítico | CT-ALERTA, CT-CLIN |
| Estimativa percebida como diagnóstico ou prescrição | 2 | 4 | Alto | CT-CICLO, CT-MED, CT-CLIN |
| Dados sintéticos apresentados como indicadores oficiais | 2 | 4 | Alto | CT-INS, CT-SUS, CT-BLOOM |
| Serviço indisponível ou artefato incompatível | 3 | 3 | Alto | CT-SMOKE, CT-PROD, CT-RESTORE |
| Dados não autorizados ou paginação ilegível no PDF | 3 | 3 | Alto | CT-PDF, CT-VISION |
| Barreira de teclado, foco, contraste ou layout | 3 | 3 | Alto | CT-ACC, CT-LAYOUT, CT-MOBILE |
| Regressão de latência ou consumo | 2 | 3 | Médio | CT-PERF |
| Instalação, atualização ou privacidade do cache | 2 | 3 | Médio | CT-PWA, CT-MOBILE |
| Aviso de prazo indevido ou interpretado como diagnóstico | 2 | 4 | Alto | CT-SUS-PRAZO, CT-CLIN |
| Relato ou calendário com dado não autorizado | 2 | 4 | Alto | CT-SUS-OUV, CT-SUS-ICS |
