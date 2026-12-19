#!/usr/bin/env bash
# Arch Linux, systemd de usuário. O serviço não inicia no boot.
set -euo pipefail
umask 077
base="$HOME/.local/share/hera-ai"
bin="$base/v0.40.24/bin/ollama"
socket="$base/run/ollama.sock"
export OLLAMA_HOST=127.0.0.1:11434
case "${1:-start}" in
  stop)
    systemctl --user stop hera-ollama-proxy.socket hera-ollama-proxy.service hera-ollama.service
    exit ;;
  status)
    "$bin" list
    "$bin" ps
    exit ;;
  start|pull) ;;
  *) echo "Use start, pull, status ou stop." >&2; exit 2 ;;
esac
test -x "$bin"
mkdir -p "$base/run" "$base/models" "$base/home"
if ! systemctl --user is-active --quiet hera-ollama.service; then
  if ss -H -lnt 'sport = :11434' | grep -q .; then
    echo "Porta 11434 já ocupada. Confira o serviço local." >&2
    exit 1
  fi
  systemd-run --user --collect --unit=hera-ollama --property=NoNewPrivileges=yes \
    --property=StandardOutput=null --property=StandardError=null --property=UMask=0077 \
    --setenv=HOME="$base/home" --setenv=OLLAMA_HOST="$OLLAMA_HOST" \
    --setenv=OLLAMA_NO_CLOUD=1 --setenv=OLLAMA_MODELS="$base/models" \
    --setenv=OLLAMA_NUM_PARALLEL=1 --setenv=OLLAMA_MAX_LOADED_MODELS=1 \
    --setenv=OLLAMA_CONTEXT_LENGTH=4096 --setenv=OLLAMA_MAX_QUEUE=1 \
    --setenv=OLLAMA_DEBUG=false --setenv=OLLAMA_DEBUG_LOG_REQUESTS=false "$bin" serve
fi
curl --retry 12 --retry-delay 1 --retry-connrefused -fsS "http://$OLLAMA_HOST/api/version"
if ! systemctl --user is-active --quiet hera-ollama-proxy.socket; then
  systemd-run --user --collect --unit=hera-ollama-proxy \
    --socket-property="ListenStream=$socket" --socket-property=SocketMode=0600 \
    --socket-property=RemoveOnStop=yes --property=NoNewPrivileges=yes \
    /usr/lib/systemd/systemd-socket-proxyd "$OLLAMA_HOST"
fi
curl -fsS --unix-socket "$socket" http://localhost/api/version
if [[ ${1:-start} == pull ]]; then
  df -h "$base"
  test "$(df -PB1 "$base" | awk 'NR==2{print $4}')" -gt 5000000000
  curl -fsS --max-time 1800 "http://$OLLAMA_HOST/api/pull" -d '{"model":"qwen3:4b","stream":false}' | grep -F success
  "$bin" list
fi
