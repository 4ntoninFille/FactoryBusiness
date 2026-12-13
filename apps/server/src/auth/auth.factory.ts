import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { organization } from 'better-auth/plugins';
import type { PrismaClient } from '../generated/prisma/client.js';

/**
 * Auth minimale : users, workspaces (plugin organisations renommé), memberships.
 * Un utilisateur peut appartenir à plusieurs workspaces : c'est la base du futur SaaS.
 */
export interface AuthOptions {
  baseURL: string;
  secret: string;
  dashboardUrl: string;
}

export function createAuth(prisma: PrismaClient, options: AuthOptions) {
  return betterAuth({
    baseURL: options.baseURL,
    secret: options.secret,
    trustedOrigins: [options.dashboardUrl],
    database: prismaAdapter(prisma, { provider: 'postgresql' }),
    emailAndPassword: { enabled: true },
    plugins: [
      organization({
        schema: {
          organization: { modelName: 'workspace' },
          member: { modelName: 'membership', fields: { organizationId: 'workspaceId' } },
          invitation: { fields: { organizationId: 'workspaceId' } },
          session: { fields: { activeOrganizationId: 'activeWorkspaceId' } },
        },
      }),
    ],
  });
}

export type FactoryAuth = ReturnType<typeof createAuth>;
