import type { ReverseProxy, SiteRoute } from './reverse-proxy.port.js';

export interface CaddyConfig {
  /** URL de l'API admin de Caddy, jamais exposée publiquement. */
  adminUrl: string;
  /** Nom du serveur HTTP dans la config JSON de Caddy. */
  serverName?: string;
  fetch?: typeof fetch;
}

/** Route Caddy (format JSON natif) pour un site de boutique. */
export const toCaddyRoute = (route: SiteRoute) => ({
  '@id': route.id,
  match: [{ host: route.hosts }],
  handle: [{ handler: 'reverse_proxy', upstreams: [{ dial: route.upstream }] }],
  terminal: true,
});

/**
 * Pilote Caddy via son API admin : ajout/suppression de routes à chaud, HTTPS automatique.
 * Chaque route porte un @id pour pouvoir être remplacée ou retirée sans toucher aux autres.
 */
export class CaddyReverseProxy implements ReverseProxy {
  readonly id = 'caddy';
  private readonly fetchFn: typeof fetch;
  private readonly serverName: string;

  constructor(private readonly config: CaddyConfig) {
    this.fetchFn = config.fetch ?? fetch;
    this.serverName = config.serverName ?? 'factory';
  }

  async upsertRoute(route: SiteRoute): Promise<void> {
    const body = JSON.stringify(toCaddyRoute(route));
    const existing = await this.call('GET', `/id/${encodeURIComponent(route.id)}`, undefined, true);
    if (existing) {
      await this.call('PATCH', `/id/${encodeURIComponent(route.id)}`, body);
    } else {
      // Insertion en tête : les routes des boutiques passent avant le fallback.
      await this.call('PUT', `/config/apps/http/servers/${this.serverName}/routes/0`, body);
    }
  }

  async removeRoute(routeId: string): Promise<void> {
    await this.call('DELETE', `/id/${encodeURIComponent(routeId)}`, undefined, true);
  }

  private async call(
    method: string,
    path: string,
    body?: string,
    allowNotFound = false,
  ): Promise<boolean> {
    const url = new URL(path, this.config.adminUrl);
    const headers: Record<string, string> = { origin: url.origin };
    if (body) headers['content-type'] = 'application/json';
    const response = await this.fetchFn(url, { method, body, headers });
    if (response.ok) return true;
    // Caddy répond 404 (ou 500 "unknown object ID") pour un @id inconnu.
    const text = await response.text();
    if (allowNotFound && (response.status === 404 || /unknown object ID/i.test(text))) return false;
    throw new Error(`Caddy admin ${method} ${path} -> ${response.status}: ${text}`);
  }
}
