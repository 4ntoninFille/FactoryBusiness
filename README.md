# FactoryBusiness

Logiciel auto-hébergé qui crée et pilote des business en ligne, pour un seul opérateur aujourd'hui et conçu pour devenir un SaaS multi-clients sans réécriture.

## Démarrer

Prérequis : Node 22.12+, Docker, `corepack enable` (une fois, pour avoir pnpm).

```bash
pnpm start:local
```

Cette commande installe les dépendances si besoin, crée `.env` avec des secrets générés, démarre PostgreSQL, Garage et Caddy, initialise le bucket Garage, applique les migrations, puis lance le serveur et le dashboard. Elle peut être relancée sans risque.

- Dashboard : http://localhost:3000 (il relaie l'API sous `/api`, en même origine)
- API : http://localhost:4000/api (santé : `/api/health`, auth : `/api/auth/*`)
- Caddy : API admin sur `127.0.0.1:2019`, sites sur les ports 8880 et 8443 en local (80 et 443 sur le VPS)
- Garage (S3) : `http://localhost:3900`, bucket `factory-library`

Ensuite, au quotidien : `pnpm dev`. Les autres commandes : `pnpm build`, `pnpm typecheck`, `pnpm test`, `pnpm lint`, `pnpm format`, `pnpm db:migrate`, `pnpm db:studio`.

Données d'exemple : `pnpm db:seed` crée le compte de dev `anto@factory.local` (mot de passe `factory-demo-2026`, modifiables via `SEED_EMAIL` / `SEED_PASSWORD`) et remplit son workspace avec 4 boutiques et 90 jours d'activité. Relancer la commande remplace les données métier de ce workspace uniquement. La planche des composants du thème est sur `/composants`.

Tests de bout en bout (Playwright) : `pnpm test:e2e` (ou `pnpm --filter @factory/dashboard test:e2e:ui` pour l'interface). Ils relancent le seed, démarrent un serveur et un dashboard dédiés sur les ports 4100 et 3100 (PostgreSQL doit tourner), puis testent connexion, inscription, portefeuille et détail d'une boutique dans Chromium. La première fois : `pnpm --filter @factory/dashboard exec playwright install chromium`. `test:e2e:video` filme chaque test, et `test:e2e:tour` enregistre une visite guidée commentée des écrans (dans `apps/dashboard/test-results/`).

## Organisation

```
apps/server         NestJS : Prisma, Better Auth, DBOS, secrets chiffrés, résolution des fournisseurs
apps/dashboard      Next.js : shadcn/ui sur Base UI, Tailwind v4, TanStack Query, Motion
packages/contracts  Contrat de l'API REST (schémas zod) partagé par le serveur et le dashboard
packages/adapters   Interfaces (ports) et adaptateurs : LLM, Git, Storage, conteneurs, reverse proxy
packages/mcp-factory Serveur MCP qui expose les outils de la factory à n'importe quel agent
infra/              Config de PostgreSQL, Garage et Caddy pour docker compose
```

## Principes

**Tout est rattaché à un workspace.** Chaque table métier porte un `workspace_id`. Les workspaces et memberships sont les tables du plugin organisations de Better Auth (renommées).

**API REST typée.** Les routes sont sous `/api`. Leurs entrées et sorties sont décrites par les schémas zod de `packages/contracts` : le serveur valide avec (`ZodValidationPipe`), le dashboard s'appuie sur les mêmes types (`src/lib/api.ts`). Toute route métier passe par `WorkspaceGuard`, qui résout le workspace actif de la session et vérifie l'appartenance : les requêtes filtrent toujours par `workspaceId`.

**Aucun fournisseur codé en dur.** Chaque capacité (LLM, Git, Storage, conteneurs, proxy) a une interface dans `packages/adapters` et un adaptateur par fournisseur. Le choix de l'adaptateur est stocké par workspace dans `provider_settings`, et `ProvidersService` construit l'adaptateur à la demande.

**Les clés ne sont jamais dans un `.env`.** Les clés API des fournisseurs sont chiffrées en AES-256-GCM dans la table `secrets`, par workspace, et liées à leur workspace et à leur nom (un chiffré copié ailleurs ne se déchiffre pas). La clé maître reste hors base (variable ou fichier sur le serveur, plus tard un KMS via `MasterKeyProvider`). Le serveur déchiffre en mémoire au moment de l'appel ; l'IA ne voit jamais une clé. Le `.env` ne contient que l'infra locale.

Noms de secrets attendus par `ProvidersService` : `llm.anthropic.apiKey`, `llm.openai.apiKey`, `git.github.token`, `storage.s3.accessKeyId`, `storage.s3.secretAccessKey`. La clé S3 de dev créée par `pnpm bootstrap` est écrite dans `.secrets/garage-dev-key.txt` (ignoré par Git), à enregistrer dans le workspace.

**Sites des boutiques.** Un repo par business ; seul contrat : un `Dockerfile` avec un `HEALTHCHECK`. Chaque boutique tourne dans son conteneur sur le réseau `factory-sites`, et Caddy reçoit sa route par son API admin.

**Workflows durables.** DBOS tourne dans le serveur, avec sa base système `factory_dbos` sur le même PostgreSQL. Un workflow d'exemple est dans `apps/server/src/workflows`.

## Tests : obligatoires pour chaque feature

Chaque feature arrive avec ses tests unitaires (Vitest, à côté du code : `*.test.ts` ou `*.spec.ts`) et ses tests Playwright (`apps/dashboard/e2e`). Chaque livraison est accompagnée de captures et d'une vidéo de la visite guidée (`test:e2e:tour`, à compléter avec les nouveaux écrans).

## Avant chaque feature : est-ce que ça casse le SaaS ?

Le dire dans le plan ou la PR. Vérifier : `workspace_id` sur chaque nouvelle donnée, secrets par workspace, aucun chemin ni compte codé en dur, fournisseurs derrière une interface, sites déployés en conteneurs isolés.
