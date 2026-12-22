#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
qa_base=${1:?Informe o diretório da execução sob qa/evidencias/hera-quality-assurance}
[[ "$qa_base" =~ ^qa/evidencias/hera-quality-assurance/[a-zA-Z0-9_-]+$ ]]
[[ "${DATABASE_URL:-}" =~ ^postgresql://postgres@127\.0\.0\.1:[0-9]+/hera_experience_test$ ]]
[[ ! -e "$qa_base/browser-results.tsv" ]]
mkdir -p "$qa_base"/{navegador,infra}
export HERA_TEST=1 NODE_ENV=development HERA_DEMO=1 HERA_TRAINING=1 SMTP_URL='' MAIL_FROM=''
export CARE_LOCAL_AI=false ALLOW_REMOTE_AI=false API_HOST=127.0.0.1 HOST=127.0.0.1
export PORT=${HERA_TEST_PORT:-35662} API_PORT=${HERA_QA_API_PORT:-45662}
export APP_ORIGIN="http://localhost:$PORT" BACKEND_URL="http://127.0.0.1:$API_PORT"
export HERA_TEST_PORT="$PORT" HERA_QA_ORIGIN="$APP_ORIGIN" HERA_TEST_ORIGIN="$APP_ORIGIN" HERA_OCR_ORIGIN="$APP_ORIGIN"
export CYPRESS_BASE_URL="$APP_ORIGIN"

node dist/index.js > "$qa_base/infra/api.log" 2>&1 &
api_pid=$!
node scripts/serve.mjs > "$qa_base/infra/frontend.log" 2>&1 &
web_pid=$!
trap 'kill "$api_pid" "$web_pid" 2>/dev/null || true' EXIT
for attempt in {1..20}; do
  if curl -fsS "$APP_ORIGIN/api/health/db" 2>/dev/null | rg -q '"test":true'; then break; fi
  sleep 1
done
kill -0 "$api_pid" "$web_pid"
curl -fsS "$APP_ORIGIN/api/health/db" | rg -q '"test":true'
printf 'etapa\texit\tlog\n' > "$qa_base/browser-results.tsv"

run() {
  local name=$1 result=0 log="$qa_base/navegador/$1.log"
  shift
  "$@" > "$log" 2>&1 || result=$?
  printf '%s\t%s\t%s\n' "$name" "$result" "$log" >> "$qa_base/browser-results.tsv"
  printf '%s exit=%s\n' "$name" "$result"
}
cypress_run() {
  local name=$1 spec=$2
  local settings="screenshotsFolder=$qa_base/navegador/$name/screenshots,downloadsFolder=$qa_base/navegador/$name/downloads,video=false"
  if [[ "$spec" == cypress/real/* ]]; then settings="$settings,specPattern=$spec"; fi
  run "$name" npm run test:e2e -- --spec "$spec" --reporter junit \
    --reporter-options "mochaFile=$qa_base/navegador/$name-[hash].xml" \
    --config "$settings"
}

run smoke-files npm run verificar -- "$APP_ORIGIN"
cypress_run smoke-core cypress/e2e/core.cy.js
if [[ "${HERA_QA_SMOKE_ONLY:-0}" == 1 ]]; then
  awk -F '\t' 'NR > 1 && $2 != 0 {failed=1} END {exit failed}' "$qa_base/browser-results.tsv"
  exit
fi
cypress_run regression 'cypress/e2e/{ai,barreiras,care,insights,qa-national,sus,vision}.cy.js'
cypress_run offline cypress/real/offline.cy.js
cypress_run phases cypress/e2e/qa-phases.cy.js
for name in support experience; do
  run "$name" env HERA_QA_EVIDENCE="$qa_base/navegador/$name" node "scripts/$name-e2e.mjs"
done
run final-experience node scripts/final-experience-e2e.mjs
run final-private node scripts/final-private-e2e.mjs
run ocr-chromium node scripts/ocr-images-e2e.mjs
run perf-insights node scripts/benchmark-insights.mjs
awk -F '\t' 'NR > 1 && $2 != 0 {failed=1} END {exit failed}' "$qa_base/browser-results.tsv"
