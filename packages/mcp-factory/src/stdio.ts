#!/usr/bin/env node
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createFactoryMcpServer } from './server.js';

// Point d'entrée stdio de développement. En production, le serveur NestJS monte ce même
// serveur MCP derrière son authentification, avec le workspace de la session.
const workspaceId = process.env.FACTORY_WORKSPACE_ID ?? 'dev';
const server = createFactoryMcpServer({ workspaceId });
await server.connect(new StdioServerTransport());
