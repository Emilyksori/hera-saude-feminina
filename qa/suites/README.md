# Suítes e reprodução

Use [TESTES.md](../../docs/TESTES.md) para preparar um banco local. Confirme o sufixo de teste e as portas livres. As suítes compartilham casos no [catálogo](../casos-de-teste/catalogo.json).

| Suíte | Seleção |
| --- | --- |
| Smoke | `HERA_QA_SMOKE_ONLY=1 bash qa/run-browser.sh qa/evidencias/hera-quality-assurance/minha-execucao` |
| Sanity | `npm run build` e script `ocr-images-e2e.mjs` contra origem local validada |
| Functional e Regression | `bash qa/run-browser.sh qa/evidencias/hera-quality-assurance/minha-execucao` |
| Integration e Security | `npm run migrate` e `npm run test:integration` no banco exclusivo; conferir também o catálogo e os controles |
| Accessibility e Compatibility | Experience com `HERA_AXE_PATH` para axe-core local; OCR em Chromium e WebKit; validação física separada |
| Performance | `node scripts/benchmark-insights.mjs` e `HERA_QA_ORIGIN=http://localhost:35662 node qa/web-vitals.mjs` |
| Exploratory | Roteiros CT-CICLO-EST, CT-CLIN-UX, CT-PDF-LAYOUT e CT-MOBILE; registrar observação e limite |
| Recuperação | `bash qa/restore-local.sh qa/evidencias/hera-quality-assurance/minha-execucao` sobre o contêiner descartável documentado |

Cypress usa XML JUnit por spec, Console e screenshots de falha. Use uma pasta nova por execução. As flags de QA e a checagem da saúde protegem as automações que escrevem. O teste local de persistência abre uma janela de 15 segundos. Sem reinício coordenado, a evidência cobre releitura e novo login. A restauração em banco separado é avaliada de forma independente.

## Restauração, compatibilidade e simuladores isolados

Para reproduzir a rodada, use o contêiner descartável com o nome e a porta abaixo. Se já existir, confirme que pertence à execução. Não reutilize volumes de desenvolvimento.

```sh
docker run --rm --detach --name hera-quality-assurance-db \
  --publish 127.0.0.1:55462:5432 --tmpfs /var/lib/postgresql/data \
  --env POSTGRES_DB=hera_quality_test --env POSTGRES_HOST_AUTH_METHOD=trust postgres:17-bookworm
docker exec hera-quality-assurance-db createdb -U postgres hera_experience_test
```

Aplique as migrations e faça o seed isolado conforme [QA](../README.md). O complemento usa a porta 35663, retesta a variante offline, verifica Electron e Firefox quando disponíveis, mede a entrada e reinicia apenas sua API de teste.

```sh
qa_out=qa/evidencias/hera-quality-assurance/minha-execucao
bash qa/run-supplement.sh "$qa_out"
docker run --rm --network container:hera-quality-assurance-db \
  --user "$(id -u):$(id -g)" --shm-size=512m \
  --mount "type=bind,source=$PWD,target=/work,readonly" \
  --mount "type=bind,source=$PWD/$qa_out,target=/results" --workdir /work \
  mcr.microsoft.com/playwright:v1.66.1-noble bash qa/container-browser.sh
```

O contêiner de navegador usa as portas internas 3400 e 3500, independentes dos laboratórios já ativos no host. Ele monta a árvore do projeto em modo somente leitura e registra resultados no diretório da execução.
