/** Port ReverseProxy : domaines et HTTPS des boutiques (Caddy aujourd'hui, Traefik possible). */
export interface SiteRoute {
  /** Identifiant stable de la route (un par business). */
  id: string;
  hosts: string[];
  /** host:port joignable depuis le proxy. */
  upstream: string;
}

export interface ReverseProxy {
  readonly id: string;
  upsertRoute(route: SiteRoute): Promise<void>;
  removeRoute(routeId: string): Promise<void>;
}
