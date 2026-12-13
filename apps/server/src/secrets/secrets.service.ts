import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { decrypt, encrypt, secretAad } from './aes-gcm.js';
import { MASTER_KEY_PROVIDER, type MasterKeyProvider } from './master-key.provider.js';

export interface SecretSummary {
  name: string;
  keyVersion: number;
  updatedAt: Date;
}

/**
 * Coffre des clés API, par workspace. Les valeurs ne sortent jamais de ce service vers
 * une IA ou une API publique : elles sont déchiffrées en mémoire juste avant l'appel
 * au fournisseur (voir `use`).
 */
@Injectable()
export class SecretsService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(MASTER_KEY_PROVIDER) private readonly masterKeys: MasterKeyProvider,
  ) {}

  async set(workspaceId: string, name: string, value: string): Promise<void> {
    const keyVersion = this.masterKeys.currentVersion;
    const key = await this.masterKeys.getKey(keyVersion);
    const { ciphertext, iv, authTag } = encrypt(value, key, secretAad(workspaceId, name));
    const data = {
      ciphertext: new Uint8Array(ciphertext),
      iv: new Uint8Array(iv),
      authTag: new Uint8Array(authTag),
      keyVersion,
    };
    await this.prisma.secret.upsert({
      where: { workspaceId_name: { workspaceId, name } },
      create: { workspaceId, name, ...data },
      update: data,
    });
  }

  /** Noms et métadonnées uniquement : jamais de valeur. */
  async list(workspaceId: string): Promise<SecretSummary[]> {
    return this.prisma.secret.findMany({
      where: { workspaceId },
      select: { name: true, keyVersion: true, updatedAt: true },
      orderBy: { name: 'asc' },
    });
  }

  async delete(workspaceId: string, name: string): Promise<void> {
    await this.prisma.secret.deleteMany({ where: { workspaceId, name } });
  }

  /** Déchiffre un secret et le passe à `fn` ; la valeur n'est pas conservée au-delà. */
  async use<T>(
    workspaceId: string,
    name: string,
    fn: (value: string) => Promise<T> | T,
  ): Promise<T> {
    return fn(await this.reveal(workspaceId, name));
  }

  /** Usage interne au serveur (construction des adaptateurs). Ne jamais exposer. */
  async reveal(workspaceId: string, name: string): Promise<string> {
    const secret = await this.prisma.secret.findUnique({
      where: { workspaceId_name: { workspaceId, name } },
    });
    if (!secret) throw new NotFoundException(`Secret "${name}" absent pour ce workspace`);
    const key = await this.masterKeys.getKey(secret.keyVersion);
    return decrypt(
      {
        ciphertext: Buffer.from(secret.ciphertext),
        iv: Buffer.from(secret.iv),
        authTag: Buffer.from(secret.authTag),
      },
      key,
      secretAad(workspaceId, name),
    );
  }
}
