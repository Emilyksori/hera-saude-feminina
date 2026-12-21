#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
qa_base=${1:?Informe o diretório da execução}
[[ "$qa_base" =~ ^qa/evidencias/hera-quality-assurance/[a-zA-Z0-9_-]+$ ]]
[[ ! -e "$qa_base/extra-results.tsv" ]]
mkdir -p "$qa_base"/{infra,navegador}
[[ "$(docker inspect -f '{{.HostConfig.Tmpfs}}' hera-quality-assurance-db)" == "map[/var/lib/postgresql/data:]" ]]
export DATABASE_URL=postgresql://postgres@127.0.0.1:55462/hera_experience_test HERA_TEST=1 NODE_ENV=development HERA_DEMO=1 HERA_TRAINING=1 SMTP_URL='' MAIL_FROM=''
export CARE_LOCAL_AI=false ALLOW_REMOTE_AI=false API_HOST=127.0.0.1 HOST=127.0.0.1 API_PORT=45663 PORT=35663 HERA_TEST_PORT=35663
export APP_ORIGIN=http://localhost:35663 CYPRESS_BASE_URL=http://localhost:35663 BACKEND_URL=http://127.0.0.1:45663 HERA_QA_ORIGIN=http://localhost:35663
node scripts/serve.mjs > "$qa_base/infra/extra-frontend.log" 2>&1 &
web_pid=$!
api_pid=''
trap 'kill "$web_pid" "$api_pid" 2>/dev/null || true' EXIT
start_api() {
  node dist/index.js >> "$qa_base/infra/extra-api.log" 2>&1 &
  api_pid=$!
  for attempt in {1..20}; do
    if curl -fsS "$APP_ORIGIN/api/health/db" 2>/dev/null | rg -q '"test":true'; then return; fi
    sleep 1
  done
  return 1
}
start_api
printf 'etapa\texit\tlog\n' > "$qa_base/extra-results.tsv"
run() {
  local name=$1 result=0 log="$qa_base/navegador/$1.log"
  shift
  "$@" > "$log" 2>&1 || result=$?
  printf '%s\t%s\t%s\n' "$name" "$result" "$log" >> "$qa_base/extra-results.tsv"
  printf '%s exit=%s\n' "$name" "$result"
}
run offline-retest npm run test:e2e -- --spec cypress/real/offline.cy.js --reporter junit --reporter-options "mochaFile=$qa_base/navegador/offline-retest-[hash].xml" --config "specPattern=cypress/real/offline.cy.js,screenshotsFolder=$qa_base/navegador/offline-retest/screenshots,video=false"
run compat-electron npm run test:e2e -- --spec cypress/e2e/qa-compat.cy.js --reporter junit --reporter-options "mochaFile=$qa_base/navegador/compat-electron-[hash].xml" --config "screenshotsFolder=$qa_base/navegador/compat-electron/screenshots,video=false"
run compat-firefox npm run test:e2e -- --browser firefox --spec cypress/e2e/qa-compat.cy.js --reporter junit --reporter-options "mochaFile=$qa_base/navegador/compat-firefox-[hash].xml" --config "screenshotsFolder=$qa_base/navegador/compat-firefox/screenshots,video=false"
run web-vitals node qa/web-vitals.mjs
node scripts/persistence.mjs --local > "$qa_base/navegador/persistence-restart.log" 2>&1 &
persistence_pid=$!
for attempt in {1..40}; do
  if rg -q 'Aguardando reinício' "$qa_base/navegador/persistence-restart.log"; then
    old_api_pid=$api_pid
    kill "$api_pid"
    wait "$api_pid" || true
    start_api
    printf 'PID da API antes e depois do reinício: %s → %s\n' "$old_api_pid" "$api_pid" > "$qa_base/infra/restart.txt"
    break
  fi
  kill -0 "$persistence_pid" 2>/dev/null || break
  sleep .25
done
result=0
wait "$persistence_pid" || result=$?
test -s "$qa_base/infra/restart.txt" || result=1
printf '%s\t%s\t%s\n' persistence-restart "$result" "$qa_base/navegador/persistence-restart.log" >> "$qa_base/extra-results.tsv"
run restore bash qa/restore-local.sh "$qa_base"
