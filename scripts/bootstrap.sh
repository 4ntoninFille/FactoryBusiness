#!/usr/bin/env bash
# Prépare l'environnement local, de façon idempotente :
# .env + secrets générés, infra docker, Garage initialisé, migrations appliquées.
set -euo pipefail
cd "$(dirname "$0")/.."

gen_b64() { openssl rand -base64 32; }
gen_hex() { openssl rand -hex 32; }
set_if_empty() { # set_if_empty KEY VALUE
  if grep -qE "^$1=$" .env; then
    local tmp; tmp=$(mktemp)
    awk -v k="$1" -v v="$2" 'BEGIN{FS=OFS="="} $1==k && $2=="" {print k"="v; next} {print}' .env >"$tmp"
    mv "$tmp" .env
  fi
}

if [ ! -f .env ]; then
  cp .env.example .env
  echo "• .env créé"
fi
set_if_empty BETTER_AUTH_SECRET "$(gen_b64)"
set_if_empty FACTORY_MASTER_KEY "$(gen_b64)"
set_if_empty GARAGE_RPC_SECRET "$(gen_hex)"
set_if_empty GARAGE_ADMIN_TOKEN "$(gen_hex)"
chmod 600 .env

echo "• Démarrage de l'infra (PostgreSQL, Garage, Caddy)"
docker compose up -d --wait postgres
docker compose up -d garage caddy

echo "• Initialisation de Garage"
garage() { docker compose exec -T -e RUST_LOG=warn garage /garage "$@"; }
for _ in $(seq 1 30); do garage status >/dev/null 2>&1 && break; sleep 1; done
if garage layout show 2>/dev/null | grep -q "No nodes currently have a role"; then
  node_id=$(garage node id -q | cut -d@ -f1)
  garage layout assign -z dc1 -c 1G "$node_id" >/dev/null
  garage layout apply --version 1 >/dev/null
fi
garage bucket info factory-library >/dev/null 2>&1 || garage bucket create factory-library >/dev/null
mkdir -p .secrets && chmod 700 .secrets
if ! garage key info factory-dev >/dev/null 2>&1; then
  garage key create factory-dev > .secrets/garage-dev-key.txt
  garage bucket allow --read --write --owner factory-library --key factory-dev >/dev/null
  chmod 600 .secrets/garage-dev-key.txt
  echo "  clé S3 de dev écrite dans .secrets/garage-dev-key.txt (à enregistrer dans le workspace)"
fi

echo "• Migrations"
pnpm --filter @factory/server db:deploy

echo "✓ Environnement prêt"
