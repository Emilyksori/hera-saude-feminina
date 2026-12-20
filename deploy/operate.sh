#!/usr/bin/env bash
# Rodar na raiz da release. A configuração fica fora dela.
set -euo pipefail
cd "$(dirname "$0")/.."
export RELEASE="${PWD##*/}"
config=/opt/hera/production.env
[[ "$(stat -c '%U:%G:%a' "$config")" == root:root:600 && ! -L "$config" ]]
function compose_hera {
  env -i PATH="$PATH" HOME="$HOME" RELEASE="$RELEASE" docker compose -p hera --env-file "$config" \
    -f compose.yaml -f compose.production.yaml -f compose.release.yaml "$@"
}
compose_hera config --format json | python3 deploy/check-release.py "$config" "$RELEASE"
case "${1:-}" in
  check) ;;
  start)
    sha256sum -c --quiet SHA256SUMS
    docker image inspect -f '{{.Id}}' hera-{postgres,backend,frontend,caddy}:"$RELEASE" | cmp image-ids -
    compose_hera up -d --no-build --pull never --wait --wait-timeout 180 postgres backend frontend
    ;;
  publish)
    docker image inspect -f '{{.Id}}' hera-{postgres,backend,frontend,caddy}:"$RELEASE" | cmp image-ids -
    compose_hera up -d --no-build --pull never --wait --wait-timeout 120 caddy
    ;;
  ps|stats|logs|stop|exec) compose_hera "$@" ;;
  *) echo 'Use check, start, publish, ps, stats, logs, stop ou exec.' >&2; exit 2 ;;
esac
