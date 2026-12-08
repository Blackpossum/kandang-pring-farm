#!/bin/sh
# Container entrypoint: apply pending migrations, then replace this shell with
# Node, so Node is PID 1's direct child and receives SIGTERM from Podman.
# Both steps read the database URL from /run/secrets/kp_database_url.
set -eu
node_modules/.bin/prisma migrate deploy
exec node dist/main.js
