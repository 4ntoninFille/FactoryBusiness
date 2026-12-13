import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Image autonome : le dashboard se déploie comme un conteneur comme le reste.
  output: 'standalone',
};

export default nextConfig;
