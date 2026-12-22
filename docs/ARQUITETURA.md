# HERA · Arquitetura detalhada

Complemento da [visão geral no README](../README.md#arquitetura-e-tecnologias).

## Tecnologias e versões

| Camada | Tecnologias na candidata |
| --- | --- |
| Interface | HTML, CSS, JavaScript, Canvas, manifesto PWA e fontes locais Manrope, Sora e Cormorant Garamond |
| API e validação | Node.js 24 no fluxo de desenvolvimento, TypeScript 5.9, Fastify 5.12.10, Zod e Swagger/OpenAPI local |
| Persistência | PostgreSQL 17, Prisma 7.10.1 e driver `pg` 8.23.1 |
| Processamento local | Tesseract.js, PDF.js 5.7.284 e Ollama opcional em desenvolvimento |
| Qualidade | Node Test Runner, Vitest 4.1.12, Cypress 15.21.2, Playwright 1.66.1 e axe-core na rodada de QA |
| Infraestrutura e documentação | Docker, Docker Compose, Caddy 2, Markdown, diagramas Mermaid e workflow de QA proposto para GitHub Actions |

## Entidades e relações

- **Conta e perfil.** `User` mantém o papel da conta e se relaciona com `Profile`, `Preferences`, `Session` e `Consent`. Os períodos ficam em `Period`, os episódios em `Symptom`, os resultados em `Result` e as imagens armazenadas em `Attachment`.
- **Histórico e jornada.** `Journal` guarda grupos de estado, inclusive itens como medicamentos. `SusJourney`, `SusStep` e `SusChange` mantêm a jornada e seu histórico. `DeviceReading` organiza medições e a conta guarda a configuração do painel.
- **Participação e apoio.** `Support` conecta titular e acompanhante. `SupportCode`, `NetworkItem` e `NetworkDelivery` sustentam convites e compartilhamento. `TrainingAlert` pertence ao treinamento. `ConsentDecision` guarda decisões por finalidade e `Garden` guarda o estado do Bloom.

[Schema Prisma](../backend/prisma/schema.prisma) · [Migrations](../backend/prisma/migrations)

## Publicação na VPS

```mermaid
flowchart LR
    HTTPS["Internet · HTTPS"] --> Proxy["Caddy · 80/443"]
    Proxy --> UI["Interface · 3000 · /healthz"]
    UI --> Backend["API · 4000 · /api/health/db"]
    Backend --> PG[("PostgreSQL · volume persistente")]
    Proxy --- TLS[("Volumes do Caddy")]
```

[Guia de operação, backup e reversão](DEPLOY_PRODUCAO.md)

## Resultados observados no OCR

Na homologação publicada, **um JPEG sintético sem extensão ou MIME** foi reconhecido no Chromium com três pares valor/unidade corretos. O formulário manual abriu e permitiu edição. Os fluxos foram cancelados sem gravação. A amostra anterior de visores em laboratório produziu **26 campos exatos e 3 ausentes**. Esses resultados delimitam o que foi observado. Câmera física, diferentes laudos, iluminação e navegadores ainda podem produzir erros ou omissões. [HERA Vision](HERA_VISION.md) · [OCR de visores](HERA_VISION_DEVICES.md) · [HERA AI](HERA_AI.md)
