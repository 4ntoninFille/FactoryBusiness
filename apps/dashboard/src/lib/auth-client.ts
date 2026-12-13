import { organizationClient } from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';
import { API_URL } from './api';

// Les workspaces sont les "organizations" de Better Auth côté API.
export const authClient = createAuthClient({
  baseURL: API_URL,
  plugins: [organizationClient()],
});
