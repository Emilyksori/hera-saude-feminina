# HERA Além do Ciclo

- Use Node.js 24 e `npm ci`. Rode setup, build, testes, lint e typecheck. Faça integrações em PostgreSQL isolado, seguindo [o guia de testes](docs/TESTES.md), com dados exclusivamente sintéticos.
- Preserve a jornada em português brasileiro, as ilustrações, as animações, as paletas e os layouts de 360 e 390 px. Use o calendário `America/Sao_Paulo`.
- Preserve a ordem dos scripts clássicos e as licenças do OCR em `public/`. Mantenha segredos e dados pessoais fora da árvore pública e do Git.
- Mantenha Fastify, Prisma e migrations versionadas em `backend/`. Preserve os dados existentes em mudanças de esquema, o Dockerfile da raiz, a porta 3000 e `/healthz`.
- Contas começam vazias. Verifique sessão e propriedade na API. Exija autorização explícita e revogável para compartilhamento. Limite a gestão a agregados autorizados com supressão de grupos pequenos.
- Preserve os limites do produto sobre diagnóstico, triagem automática e envio externo de informações de saúde. Publique ou altere infraestrutura de produção somente com autorização explícita. Preserve volumes e mantenha segredos fora do chat.
