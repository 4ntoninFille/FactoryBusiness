import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;
const KEY_LENGTH = 32;

export interface EncryptedPayload {
  ciphertext: Buffer;
  iv: Buffer;
  authTag: Buffer;
}

function assertKey(key: Buffer): void {
  if (key.length !== KEY_LENGTH) {
    throw new Error(`La clé AES-256 doit faire ${KEY_LENGTH} octets (reçu ${key.length})`);
  }
}

/**
 * Chiffre en AES-256-GCM (crypto natif de Node). `aad` lie le chiffré à son contexte
 * (workspace + nom du secret) : un chiffré copié vers un autre workspace ne se déchiffre pas.
 */
export function encrypt(plaintext: string, key: Buffer, aad: string): EncryptedPayload {
  assertKey(key);
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  cipher.setAAD(Buffer.from(aad, 'utf8'));
  const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  return { ciphertext, iv, authTag: cipher.getAuthTag() };
}

export function decrypt(payload: EncryptedPayload, key: Buffer, aad: string): string {
  assertKey(key);
  const decipher = createDecipheriv(ALGORITHM, key, payload.iv);
  decipher.setAAD(Buffer.from(aad, 'utf8'));
  decipher.setAuthTag(payload.authTag);
  return Buffer.concat([decipher.update(payload.ciphertext), decipher.final()]).toString('utf8');
}

export const secretAad = (workspaceId: string, name: string): string =>
  `factory:secret:v1:${workspaceId}:${name}`;
