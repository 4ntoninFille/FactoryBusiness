/**
 * Port ContainerRuntime : chaque boutique tourne dans son propre conteneur isolé.
 * Seul contrat avec le repo d'une boutique : un Dockerfile qui démarre le site, avec un HEALTHCHECK.
 */
export interface SiteContainerSpec {
  workspaceId: string;
  businessId: string;
  /** Image construite depuis le Dockerfile du repo de la boutique. */
  image: string;
  /** Port écouté par le site dans le conteneur. */
  internalPort: number;
  env?: Record<string, string>;
  /** Réseau partagé avec le reverse proxy. */
  network: string;
  memoryMb?: number;
  cpus?: number;
}

export type ContainerHealth = 'starting' | 'healthy' | 'unhealthy' | 'none';

export interface SiteContainer {
  id: string;
  name: string;
  running: boolean;
  health: ContainerHealth;
  /** Adresse joignable par le proxy (nom DNS sur le réseau docker + port). */
  upstream: string;
}

export interface ContainerRuntime {
  readonly id: string;
  run(spec: SiteContainerSpec): Promise<SiteContainer>;
  inspect(name: string): Promise<SiteContainer | null>;
  stop(name: string): Promise<void>;
  remove(name: string): Promise<void>;
}

/** Nom de conteneur déterministe et unique par workspace + business. */
export const siteContainerName = (workspaceId: string, businessId: string): string =>
  `shop-${workspaceId}-${businessId}`.toLowerCase().replace(/[^a-z0-9_.-]/g, '-');
