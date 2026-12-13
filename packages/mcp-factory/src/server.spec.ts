import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { describe, expect, it } from 'vitest';
import { createFactoryMcpServer } from './server.js';

async function connect(deps: Parameters<typeof createFactoryMcpServer>[0]) {
  const server = createFactoryMcpServer(deps);
  const client = new Client({ name: 'test', version: '0.0.0' });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
  return client;
}

describe('serveur MCP Factory', () => {
  it('expose factory_ping avec le workspace du contexte', async () => {
    const client = await connect({ workspaceId: 'ws_1' });
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name)).toEqual(['factory_ping']);

    const result = await client.callTool({ name: 'factory_ping', arguments: { message: 'hi' } });
    expect(result.content).toEqual([
      { type: 'text', text: JSON.stringify({ pong: 'hi', workspaceId: 'ws_1' }) },
    ]);
  });

  it('expose factory_list_businesses quand l’hôte le fournit', async () => {
    const client = await connect({
      workspaceId: 'ws_1',
      listBusinesses: async () => [{ id: 'b1', name: 'Boutique', status: 'DRAFT' }],
    });
    const result = await client.callTool({ name: 'factory_list_businesses', arguments: {} });
    expect(result.content).toEqual([
      { type: 'text', text: JSON.stringify([{ id: 'b1', name: 'Boutique', status: 'DRAFT' }]) },
    ]);
  });
});
