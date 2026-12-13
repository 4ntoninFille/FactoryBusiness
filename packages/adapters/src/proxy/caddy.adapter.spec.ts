import { describe, expect, it, vi } from 'vitest';
import { CaddyReverseProxy, toCaddyRoute } from './caddy.adapter.js';

const route = {
  id: 'shop-ws1-biz1',
  hosts: ['boutique.example.com'],
  upstream: 'shop-ws1-biz1:3000',
};

describe('CaddyReverseProxy', () => {
  it('construit une route Caddy avec un @id stable', () => {
    expect(toCaddyRoute(route)).toMatchObject({
      '@id': 'shop-ws1-biz1',
      match: [{ host: ['boutique.example.com'] }],
      handle: [{ handler: 'reverse_proxy', upstreams: [{ dial: 'shop-ws1-biz1:3000' }] }],
    });
  });

  it("insère la route quand elle n'existe pas", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response('unknown object ID', { status: 404 }))
      .mockResolvedValueOnce(new Response(null, { status: 200 }));
    const proxy = new CaddyReverseProxy({ adminUrl: 'http://caddy:2019', fetch: fetchMock });

    await proxy.upsertRoute(route);

    const [url, init] = fetchMock.mock.calls[1]!;
    expect(String(url)).toBe('http://caddy:2019/config/apps/http/servers/factory/routes/0');
    expect(init?.method).toBe('PUT');
  });

  it('remplace la route quand elle existe déjà', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response('{}', { status: 200 }))
      .mockResolvedValueOnce(new Response(null, { status: 200 }));
    const proxy = new CaddyReverseProxy({ adminUrl: 'http://caddy:2019', fetch: fetchMock });

    await proxy.upsertRoute(route);

    const [url, init] = fetchMock.mock.calls[1]!;
    expect(String(url)).toBe('http://caddy:2019/id/shop-ws1-biz1');
    expect(init?.method).toBe('PATCH');
  });
});
