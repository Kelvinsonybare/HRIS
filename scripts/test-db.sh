#!/usr/bin/env bash
# Runs all migrations + RLS/security tests against a throwaway local PostgreSQL.
# Requires PostgreSQL 15+ server binaries (pg_ctl, initdb) on PATH or PG_BIN.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PG_BIN="${PG_BIN:-$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1)}"
export PATH="$PG_BIN:$PATH"
WORK="$(mktemp -d)"
PORT="${PGTEST_PORT:-54329}"
cleanup() { pg_ctl -D "$WORK/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$WORK"; }
trap cleanup EXIT

RUN_AS=()
if [ "$(id -u)" = "0" ]; then chown -R postgres "$WORK"; RUN_AS=(runuser -u postgres --); fi

"${RUN_AS[@]}" initdb -D "$WORK/data" -A trust -U postgres >/dev/null
"${RUN_AS[@]}" pg_ctl -D "$WORK/data" -o "-p $PORT -k $WORK -c listen_addresses=''" -l "$WORK/log" -w start >/dev/null

PSQL=(psql -X -q -t -A -v ON_ERROR_STOP=1 -h "$WORK" -p "$PORT" -U postgres -d postgres)
"${PSQL[@]}" -f "$ROOT/supabase/tests/00_supabase_shim.sql"
for f in "$ROOT"/supabase/migrations/*.sql; do
  echo "migrate: $(basename "$f")"
  "${PSQL[@]}" -f "$f" 2>&1 | sed -n -e "s/.*NOTICE:  /  /p" -e "/ERROR/p"
done
for f in "$ROOT"/supabase/tests/[1-9]*.sql; do
  echo "test:    $(basename "$f")"
  "${PSQL[@]}" -f "$f" 2>&1 | sed -n -e "s/.*NOTICE:  /  /p" -e "/ERROR/p"
done
echo "All database tests passed."
