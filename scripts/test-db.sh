#!/usr/bin/env bash
# Runs the SQL files in a throwaway database (setup and tarko twice), then the rule checks. Needs local Postgres.
set -euo pipefail
cd "$(dirname "$0")/.."
DB=tarko_test
PSQL="psql -v ON_ERROR_STOP=1 -q"
dropdb --if-exists "$DB"; createdb "$DB"
$PSQL -d "$DB" -f tests/db/stubs.sql
$PSQL -d "$DB" -f supabase/setup.sql >/dev/null
$PSQL -d "$DB" -f supabase/setup.sql >/dev/null
$PSQL -d "$DB" -f tests/db/rules.sql | grep "DATABASE RULES OK"
$PSQL -d "$DB" -f supabase/speed.sql >/dev/null
$PSQL -d "$DB" -f tests/db/speed.sql
$PSQL -d "$DB" -f supabase/tarko.sql >/dev/null
$PSQL -d "$DB" -f supabase/tarko.sql >/dev/null
$PSQL -d "$DB" -f tests/db/tarko.sql | grep "TARKO SQL OK"
$PSQL -d "$DB" -f supabase/timer.sql >/dev/null
$PSQL -d "$DB" -f supabase/timer.sql >/dev/null
$PSQL -d "$DB" -f tests/db/timer.sql
$PSQL -d "$DB" -f supabase/onboarding.sql >/dev/null
$PSQL -d "$DB" -f supabase/onboarding.sql >/dev/null
$PSQL -d "$DB" -f tests/db/onboarding.sql
dropdb "$DB"
