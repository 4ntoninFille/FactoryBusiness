import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

/**
 * Dépendances injectées par l'hôte (le serveur NestJS). Le serveur MCP ne connaît ni la base
 * ni les fournisseurs : il expose des outils qui délèguent à ces ports.
 * Le workspace vient toujours du contexte authentifié de l'hôte, jamais d'un argument fourni par l'IA.
 */
export interface FactoryMcpDeps {
  workspaceId: string;
  listBusinesses?: () => Promise<Array<{ id: string; name: string; status: string }>>;
}

export const FACTORY_MCP_VERSION = '0.0.0';

export function createFactoryMcpServer(deps: FactoryMcpDeps): McpServer {
  const server = new McpServer({ name: 'factory', version: FACTORY_MCP_VERSION });

  server.registerTool(
    'factory_ping',
    {
      title: 'Ping',
      description: 'Vérifie que la factory répond et renvoie le workspace courant.',
      inputSchema: { message: z.string().optional() },
    },
    async ({ message }) => ({
      content: [
        {
          type: 'text',
          text: JSON.stringify({ pong: message ?? 'pong', workspaceId: deps.workspaceId }),
        },
      ],
    }),
  );

  if (deps.listBusinesses) {
    const listBusinesses = deps.listBusinesses;
    server.registerTool(
      'factory_list_businesses',
      {
        title: 'Lister les business',
        description: 'Liste les business du workspace courant.',
        inputSchema: {},
      },
      async () => ({
        content: [{ type: 'text', text: JSON.stringify(await listBusinesses()) }],
      }),
    );
  }

  return server;
}
