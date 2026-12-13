import { randomUUID } from 'node:crypto';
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
  /** Connexion GitHub de l'instance (app OAuth de l'opérateur), désactivée si absente. */
  github?: { clientId: string; clientSecret: string };
}

export function createAuth(prisma: PrismaClient, options: AuthOptions) {
  return betterAuth({
    baseURL: options.baseURL,
    secret: options.secret,
    trustedOrigins: [options.dashboardUrl],
    database: prismaAdapter(prisma, { provider: 'postgresql' }),
    emailAndPassword: { enabled: true, minPasswordLength: 10 },
    socialProviders: options.github ? { github: options.github } : {},
    databaseHooks: {
      user: {
        create: {
          // Chaque compte naît avec son propre workspace dont il est propriétaire.
          after: async (user) => {
            await createPersonalWorkspace(prisma, user);
          },
        },
      },
      session: {
        create: {
          // La session s'ouvre sur le premier workspace de l'utilisateur.
          before: async (session) => {
            const membership = await prisma.membership.findFirst({
              where: { userId: session.userId },
              orderBy: { createdAt: 'asc' },
            });
            return { data: { ...session, activeOrganizationId: membership?.workspaceId ?? null } };
          },
        },
      },
    },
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

export async function createPersonalWorkspace(
  prisma: PrismaClient,
  user: { id: string; name: string },
): Promise<string> {
  const id = randomUUID();
  await prisma.workspace.create({
    data: {
      id,
      name: 'Mon workspace',
      slug: `ws-${id.slice(0, 8)}`,
      memberships: { create: { id: randomUUID(), userId: user.id, role: 'owner' } },
    },
  });
  return id;
}

export type FactoryAuth = ReturnType<typeof createAuth>;
