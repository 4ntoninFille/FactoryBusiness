import type { NextConfig } from 'next';

// Adresse du serveur NestJS vue depuis le dashboard (réseau interne en prod).
const API_INTERNAL_URL = process.env.API_INTERNAL_URL ?? 'http://localhost:4000';

const nextConfig: NextConfig = {
  // Image autonome : le dashboard se déploie comme un conteneur comme le reste.
  output: 'standalone',
  // L'API est relayée en même origine : cookies de session first-party, pas de CORS.
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${API_INTERNAL_URL}/api/:path*` }];
  },
};

export default nextConfig;
