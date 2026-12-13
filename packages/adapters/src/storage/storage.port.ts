/** Port Storage : bibliothèque des générations (compatible S3). */
export interface PutObjectInput {
  key: string;
  body: Uint8Array | string;
  contentType?: string;
}

export interface StoredObject {
  key: string;
  size?: number;
  etag?: string;
}

export interface ObjectStorage {
  readonly id: string;
  put(input: PutObjectInput): Promise<StoredObject>;
  get(key: string): Promise<Uint8Array | null>;
  delete(key: string): Promise<void>;
  list(prefix: string): Promise<StoredObject[]>;
  signedUrl(key: string, expiresInSeconds?: number): Promise<string>;
}

/**
 * Clé d'objet toujours préfixée par le workspace : pas de fuite possible entre clients
 * quand un même bucket est partagé (passage au SaaS).
 */
export const workspaceObjectKey = (workspaceId: string, ...parts: string[]): string => {
  if (!workspaceId) throw new Error('workspaceId requis');
  const clean = parts.map((p) => p.replace(/^\/+|\/+$/g, '')).filter(Boolean);
  if (clean.some((p) => p.split('/').includes('..'))) throw new Error('chemin invalide');
  return ['workspaces', workspaceId, ...clean].join('/');
};
