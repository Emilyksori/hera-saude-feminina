#!/usr/bin/env bash
set -euo pipefail
[[ -d /results/navegador && -d /results/infra && ! -e /results/isolated-results.tsv ]]
export DATABASE_URL=postgresql://postgres@127.0.0.1:5432/hera_experience_test HERA_TEST=1 NODE_ENV=development
export HERA_DEMO=1 HERA_TRAINING=1 SMTP_URL='' MAIL_FROM='' CARE_LOCAL_AI=false ALLOW_REMOTE_AI=false
export API_HOST=127.0.0.1 HOST=127.0.0.1 API_PORT=4000
export HOME=/tmp
trap 'kill "${api_pid:-}" "${web_pid:-}" 2>/dev/null || true' EXIT
printf 'etapa\texit\tlog\n' > /results/isolated-results.tsv
run() {
  local name=$1 port=$2 result=0
  shift 2
  export PORT="$port" APP_ORIGIN="http://localhost:$port" BACKEND_URL=http://127.0.0.1:4000
  export HERA_QA_ORIGIN="$APP_ORIGIN" HERA_OCR_ORIGIN="$APP_ORIGIN" HERA_QA_EVIDENCE="/results/navegador/$name"
  node dist/index.js > "/results/infra/$name-api.log" 2>&1 &
  api_pid=$!
  node scripts/serve.mjs > "/results/infra/$name-web.log" 2>&1 &
  web_pid=$!
  for attempt in {1..20}; do
    if node -e 'fetch(process.env.APP_ORIGIN+"/api/health/db").then(r=>r.json()).then(v=>process.exit(v.test ? 0 : 1)).catch(()=>process.exit(1))'; then break; fi
    sleep 1
  done
  "$@" > "/results/navegador/$name.log" 2>&1 || result=$?
  printf '%s\t%s\tnavegador/%s.log\n' "$name" "$result" "$name" >> /results/isolated-results.tsv
  printf '%s exit=%s\n' "$name" "$result"
  kill "$api_pid" "$web_pid" 2>/dev/null || true
  wait "$api_pid" "$web_pid" 2>/dev/null || true
}
run ocr-webkit-retest 3529 env HERA_OCR_WEBKIT=1 node scripts/ocr-images-e2e.mjs
export HERA_DEVICES_LAB=1
run devices-lab 3500 node scripts/devices-e2e.mjs
unset HERA_DEVICES_LAB
export HERA_BLOOM_DEMO=1
run bloom-lab 3400 node scripts/bloom-e2e.mjs
