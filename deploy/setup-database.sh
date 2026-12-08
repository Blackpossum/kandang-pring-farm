#!/bin/sh
# Creates the Kandang Pring role and database for one environment inside the
# platform's postgres container, and stores the connection URL as the Podman
# secret the API reads. Run as the selfhost user:
#   deploy/setup-database.sh staging
#
# The password is generated here and goes straight into Postgres (over stdin)
# and into the Podman secret: it is never printed, typed or written to disk.
# Safe to run again: once the secret already points at the platform postgres,
# nothing changes.
set -eu

ENVIRONMENT="${1:?usage: setup-database.sh staging|prod}"
case "$ENVIRONMENT" in staging | prod) ;; *) echo "unknown environment: $ENVIRONMENT" >&2; exit 1 ;; esac

NAME="kp_api_${ENVIRONMENT}"
SECRET="kp_database_url_${ENVIRONMENT}"
DB_HOST="postgres:5432"

if podman secret inspect --showsecret "$SECRET" --format '{{.SecretData}}' 2>/dev/null | grep -q "@${DB_HOST}/"; then
  echo "$SECRET already points at the platform postgres; nothing to do."
  exit 0
fi

PASSWORD="$(head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n')"

ROLE_EXISTS="$(podman exec postgres psql -U postgres -Atc "SELECT 1 FROM pg_roles WHERE rolname = '${NAME}'")"
DB_EXISTS="$(podman exec postgres psql -U postgres -Atc "SELECT 1 FROM pg_database WHERE datname = '${NAME}'")"

{
  printf '\\set ON_ERROR_STOP on\n'
  printf '\\set pw %s\n' "$PASSWORD"
  if [ "$ROLE_EXISTS" = "1" ]; then
    printf "ALTER ROLE %s WITH LOGIN PASSWORD :'pw' CONNECTION LIMIT 10;\n" "$NAME"
  else
    printf "CREATE ROLE %s WITH LOGIN PASSWORD :'pw' CONNECTION LIMIT 10;\n" "$NAME"
  fi
  if [ "$DB_EXISTS" != "1" ]; then
    printf 'CREATE DATABASE %s OWNER %s;\n' "$NAME" "$NAME"
  fi
  # Only the owner may connect; other apps' roles cannot see this database.
  printf 'REVOKE ALL ON DATABASE %s FROM PUBLIC;\n' "$NAME"
} | podman exec -i postgres psql -U postgres -q

printf 'postgresql://%s:%s@%s/%s?schema=public&connection_limit=5' \
  "$NAME" "$PASSWORD" "$DB_HOST" "$NAME" |
  podman secret create --replace "$SECRET" - >/dev/null

echo "Role and database $NAME ready; secret $SECRET now points at the platform postgres."
