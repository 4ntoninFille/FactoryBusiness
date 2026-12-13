import { readFileSync } from 'node:fs';

/**
 * Port de la clé maître. Aujourd'hui : fichier ou variable d'environnement sur le serveur.
 * Demain : OVH KMS ou Vault, via un autre adaptateur, sans toucher au SecretsService.
 */
export interface MasterKeyProvider {
  readonly currentVersion: number;
  getKey(version: number): Promise<Buffer>;
}

export const MASTER_KEY_PROVIDER = Symbol('MASTER_KEY_PROVIDER');

export interface LocalMasterKeyOptions {
  key?: string;
  keyFile?: string;
  version: number;
}

/** Clé maître locale (base64, 32 octets), lue une fois au démarrage, jamais stockée en base. */
export class LocalMasterKeyProvider implements MasterKeyProvider {
  readonly currentVersion: number;
  private readonly key: Buffer;

  constructor(options: LocalMasterKeyOptions) {
    const encoded = options.key ?? (options.keyFile ? readFileSync(options.keyFile, 'utf8') : '');
    const key = Buffer.from(encoded.trim(), 'base64');
    if (key.length !== 32) {
      throw new Error('La clé maître doit être 32 octets encodés en base64');
    }
    this.key = key;
    this.currentVersion = options.version;
  }

  async getKey(version: number): Promise<Buffer> {
    if (version !== this.currentVersion) {
      throw new Error(`Version de clé maître inconnue : ${version}`);
    }
    return this.key;
  }
}
