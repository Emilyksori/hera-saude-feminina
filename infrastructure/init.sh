#!/bin/sh
set -eu
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<'SQL'
\getenv app_password APP_DB_PASSWORD
CREATE ROLE hera LOGIN PASSWORD :'app_password';
ALTER DATABASE hera OWNER TO hera;
ALTER SCHEMA public OWNER TO hera;
SQL
