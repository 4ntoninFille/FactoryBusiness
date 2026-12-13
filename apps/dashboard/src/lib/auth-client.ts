import { organizationClient } from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';

// Better Auth est servi sous /api/auth, en même origine (relais Next vers le serveur).
// Les workspaces sont les "organizations" de Better Auth côté API.
export const authClient = createAuthClient({
  plugins: [organizationClient()],
});
