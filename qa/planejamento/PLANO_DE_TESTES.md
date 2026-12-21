# Plano de testes da release

## Objetivo e escopo

Avaliar os fluxos da titular, do acompanhante e da gestão e identificar riscos residuais antes de liberar a revisão. O inventário cobre os recursos observados no código, na API e nos guias técnicos. A execução prioriza isolamento, consentimento, integridade, revisão humana do OCR e distinção entre demonstração e serviço oficial. Instalação em iPhone físico, eficácia clínica, interoperabilidade com filas oficiais, sincronização de sensores reais e carga em produção ficam fora desta rodada.

## Arquitetura e ambientes

O navegador executa scripts clássicos, OCR e geração de PDF locais. A interface encaminha requisições a Fastify. Prisma usa PostgreSQL 17 com migrations versionadas. Em produção, Caddy termina HTTPS. Use Node 24, npm com lockfile, Node Test Runner, Vitest, PostgreSQL descartável, Cypress Electron e Playwright Chromium/WebKit. O Swagger local e os contratos de integração atendem à inspeção e ao exercício da API. Playwright complementa OCR, Experience e compatibilidade. A IA usa stubs nas verificações determinísticas e fica desativada no navegador, salvo o caso offline.

Use dois bancos locais. A integração usa contas sintéticas independentes. A navegação pode reutilizar o seed de Emily e Matheus exclusivamente em `hera_experience_test`. Preserve a fixture de laudo, os visores fictícios e os arquivos de importação. Mantenha SMTP vazio, IA remota desligada e o marcador `test: true`. Nunca execute o seed na VPS.

## Execução e triagem

Entrada requer baseline limpo, lockfile instalado, banco sintético confirmado, build válido e navegador disponível. Execute primeiro contratos críticos, depois fluxos funcionais, regressão essencial, acessibilidade, compatibilidade, desempenho e recuperação. Use partições válidas e inválidas, limites numéricos e de datas, tabelas de decisão por papel e consentimento e transições de sessão, vínculo e edição. Para exploração, registre hipótese, condições, ações e observações.

Suspenda o teste ao identificar alvo incorreto, dados reais, dúvida de isolamento, indisponibilidade da dependência ou falha crítica. Retome após corrigir a condição e repetir o pré-teste sem mudanças no oráculo. Identifique repetição, versão, navegador e resultado separadamente. Registre o defeito com severidade pelo impacto e prioridade pela urgência. Casos bloqueados permanecem visíveis.

Saída exige resultados vinculados ao baseline, evidências sanitizadas, defeitos classificados, riscos residuais e os critérios do [Quality Gate](QUALITY_GATE.md). Repita as suítes críticas em cada candidata. Adicione regressão depois de reproduzir uma falha e só encerre o defeito após reteste.

## Referências conceituais

- Projeto, seleção por risco e técnicas de caixa-preta. [ISTQB CTFL](https://istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0/)
- Adequação funcional, interação, segurança, confiabilidade e eficiência. [ISO/IEC 25010:2023](https://www.iso.org/standard/78176.html)
- Critérios A e AA para auditoria parcial, complementados por inspeção manual. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- Controles defensivos de sessão, autorização e segurança da API. [OWASP Top 10](https://owasp.org/www-project-top-ten/) · [OWASP API Security Top 10](https://api-security.owasp.org/)
- Finalidade, necessidade, transparência, segurança e prevenção. [LGPD, art. 6º](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm)

Parecer interno de qualidade de software. A cobertura parcial dessas referências não constitui certificação, autorização regulatória ou validação clínica.
