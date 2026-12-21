# HERA — Além do Ciclo

A HERA é uma aplicação web em português brasileiro desenvolvida para o Hackathon Tech Girls. Ela ajuda usuárias do Sistema Único de Saúde (SUS) a organizar sua jornada de cuidado e preparar consultas com os registros que escolherem compartilhar.

Datas de solicitações, encaminhamentos, resultados de exames e anotações pessoais podem ficar espalhados entre papéis e aplicativos. A HERA reúne esses registros e dá à titular controle sobre o que leva à consulta ou compartilha com sua rede de apoio.

**Demonstração pública.** Use contas e registros fictícios. [Abrir a HERA](https://herasaude.duckdns.org/) · [Explorar o painel sintético](https://herasaude.duckdns.org/#demo)

## Funcionalidades

- Diário de sintomas e sentimentos, mapa corporal, acompanhamento do ciclo e espaços para gestação, pós-parto e climatério.
- Organização das etapas e tempos de espera informados pela usuária, busca de unidades com catálogo público e preparação de consultas.
- Importação de fotos e PDFs com OCR no navegador, revisão de resultados e exportação seletiva no Passaporte de Saúde.
- Registro de medições, importação de CSV e de um subconjunto da exportação do Saúde do iPhone.
- Rede de apoio com convites, tarefas, pedidos de ajuda e permissões revogáveis.
- HERA Care com resumos por regras e opção de IA local via Ollama em ambientes configurados.
- HERA Bloom para registrar contribuições declaradas e HERA Insights para indicadores agregados com consentimento.

## Tecnologias e arquitetura

O frontend usa HTML, CSS e JavaScript em scripts clássicos carregados na ordem de `public/index.html`. A API usa Node.js 24, TypeScript, Fastify e Prisma com PostgreSQL 17. O navegador processa OCR com Tesseract.js e PDFs com PDF.js. O projeto usa Node Test Runner, Vitest, Cypress e Playwright para testes.

```text
Navegador → servidor da interface (3000) → /api/ → Fastify (4000) → PostgreSQL
```

Em produção, o Caddy termina o HTTPS. A interface responde em `/healthz` e a API verifica a conexão em `/api/health/db`. O esquema e as migrations ficam em `backend/prisma/`. O calendário usa `America/Sao_Paulo`.

## Execução local

Execute os comandos na raiz do repositório com Node.js 24.

```sh
npm ci
npm run setup
npm run build
```

O setup cria `.env` com senhas aleatórias e preserva o arquivo se ele já existir. Guarde a configuração fora de `public/` e do Git.

Para usar uma instalação local do PostgreSQL 17, configure `DATABASE_URL` no terminal para um banco exclusivo da HERA. Confirme o destino antes de aplicar as migrations e iniciar a aplicação.

```sh
npm run migrate
npm run dev
```

Abra [localhost:3000](http://localhost:3000). Use a origem configurada em `APP_ORIGIN` para permitir gravações.

### Docker Compose

Após o setup, execute `docker compose up -d --build --wait`. O Compose de desenvolvimento mantém o PostgreSQL na rede interna e persiste os dados em volume. O backend aplica as migrations na inicialização. Confira os serviços com `docker compose ps` e encerre com `docker compose stop`.

## Testes

```sh
npm test
npm run lint
npm run typecheck
```

Para integrações e testes de navegador, use PostgreSQL de teste e dados sintéticos. O guia documenta a configuração isolada, os comandos de Vitest, Cypress e Playwright e os testes de persistência. [Guia de execução](docs/TESTES.md) · [Plano de QA](qa/docs/plano_de_testes.md) · [Matriz de rastreabilidade](qa/docs/matriz_rastreabilidade.md)

## Segurança e privacidade

As contas começam vazias. A API verifica sessão e propriedade dos recursos privados. O compartilhamento exige autorização explícita e revogável. A gestão recebe agregados autorizados com supressão de grupos pequenos. OCR e geração do Passaporte ocorrem no navegador. A IA é opcional e local quando configurada. [API e permissões](docs/API.md) · [Privacidade da rede de apoio](docs/PRIVACIDADE_REDE_APOIO.md) · [Metodologia dos indicadores](docs/METODOLOGIA_INDICADORES.md)

## Limitações

A HERA é um protótipo. Não oferece diagnóstico, triagem, atendimento de emergência, agendamento, acesso a filas oficiais do SUS ou sincronização automática com dispositivos. O catálogo CNES tem cobertura parcial e seus dados devem ser confirmados com a rede municipal. Resultados de OCR exigem revisão. A recuperação de senha por e-mail depende da configuração de SMTP.

## Documentação técnica

| Assunto | Guias |
| --- | --- |
| Jornada e registros | [HERA SUS](docs/HERA_SUS.md), [HERA Care](docs/HERA_CARE.md), [Vision](docs/HERA_VISION.md), [Dispositivos](docs/HERA_DEVICES.md) |
| Rede, indicadores e contribuições | [Support](docs/HERA_SUPPORT.md), [Insights](docs/HERA_INSIGHTS.md), [Bloom](docs/HERA_BLOOM.md) |
| Interface | [Design](DESIGN.md), [acessibilidade](docs/ACESSIBILIDADE.md), [PWA](docs/PWA.md) |
| Operação | [Produção, release e recuperação](docs/DEPLOY_PRODUCAO.md), [guia de testes](docs/TESTES.md) |
| Componentes locais | [HERA AI](docs/HERA_AI.md), [licenças do OCR](public/ocr/) |
