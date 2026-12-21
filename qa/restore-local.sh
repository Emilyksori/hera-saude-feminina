#!/usr/bin/env bash
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
qa_base=${1:?Informe o diretório da execução}
[[ "$qa_base" =~ ^qa/evidencias/hera-quality-assurance/[a-zA-Z0-9_-]+$ ]]
container=hera-quality-assurance-db
source_database=hera_experience_test
restore_database=hera_quality_restore_test
[[ "$(docker inspect -f '{{.HostConfig.Tmpfs}}' "$container")" == "map[/var/lib/postgresql/data:]" ]]
mkdir -p "$qa_base/infra"
dump=$(mktemp "$qa_base/infra/restore.XXXXXXXX")
trap 'unlink "$dump"' EXIT
docker exec "$container" pg_dump -U postgres -d "$source_database" --format=custom --no-owner --no-privileges > "$dump"
sha256sum "$dump" > "$qa_base/infra/dump.sha256"
sha256sum --check --quiet "$qa_base/infra/dump.sha256"
docker exec -i "$container" pg_restore --list < "$dump" > "$qa_base/infra/dump-inventory.txt"
docker exec "$container" createdb -U postgres "$restore_database"
docker exec -i "$container" pg_restore -U postgres -d "$restore_database" \
  --exit-on-error --single-transaction --no-owner --no-privileges < "$dump"

fingerprint() {
  awk '/^COPY public[.]/ { tab=$2; print; next } /^\\[.]$/ { tab=""; next } tab {print tab, $0}' \
    | LC_ALL=C sort | sha256sum | cut -d' ' -f1
}
expected=$(docker exec -i "$container" pg_restore --file=- --data-only --exit-on-error < "$dump" | fingerprint)
actual=$(docker exec "$container" pg_dump -U postgres -d "$restore_database" --data-only | fingerprint)
[[ "$expected" == "$actual" ]]
docker exec "$container" psql -XAt -U postgres -d "$restore_database" -v ON_ERROR_STOP=1 -c \
  'SELECT count(*) FROM _prisma_migrations WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL'
echo 'Dados e migrations coincidem com o dump restaurado.'
