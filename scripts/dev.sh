#!/usr/bin/env bash
# Une commande : prépare l'environnement (idempotent) puis lance serveur + dashboard.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -d node_modules ] || pnpm install
bash scripts/bootstrap.sh
exec pnpm dev
