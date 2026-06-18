#!/usr/bin/env bash
# Start the local user-space PostgreSQL 16 (installed without root into $HOME/pg,
# data dir $HOME/pgdata, listening on port 5433). Created during dev setup.
#
# For a normal/system Postgres instead, run that and point the backend at it via
#   DATABASE_URL=postgres://user:pass@host:5432/todoapp?sslmode=disable
set -e

PG_HOME="${PG_HOME:-$HOME/pg}"
PGDATA="${PGDATA:-$HOME/pgdata}"
PGBIN="$PG_HOME/usr/lib/postgresql/16/bin"

if [ ! -x "$PGBIN/postgres" ]; then
  echo "Local Postgres not found at $PGBIN. Install it or use a system Postgres + DATABASE_URL." >&2
  exit 1
fi

export LD_LIBRARY_PATH="$PG_HOME/usr/lib/x86_64-linux-gnu:$LD_LIBRARY_PATH"
mkdir -p /tmp/pgsock
echo "Starting PostgreSQL on 127.0.0.1:5433 (data: $PGDATA) …"
exec "$PGBIN/postgres" -D "$PGDATA" -p 5433 -k /tmp/pgsock
