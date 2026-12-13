/** Compte et données du seed de dev (apps/server/src/seed/seed.ts). */
export const SEED_USER = {
  email: process.env.SEED_EMAIL ?? 'anto@factory.local',
  password: process.env.SEED_PASSWORD ?? 'factory-demo-2026',
  name: 'anto',
};

export const SEED_SHOPS = ['postalemoi.fr', 'minimoi3d.com', 'lumiphane.fr', 'quartierposter.fr'];

export const AUTH_STATE = 'e2e/.auth/user.json';
