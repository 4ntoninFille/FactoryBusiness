import { randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { decrypt, encrypt, secretAad } from './aes-gcm.js';

const key = randomBytes(32);

describe('AES-256-GCM', () => {
  it('chiffre puis déchiffre', () => {
    const aad = secretAad('ws_1', 'llm.anthropic.apiKey');
    const payload = encrypt('sk-ant-123', key, aad);
    expect(payload.ciphertext.toString('utf8')).not.toContain('sk-ant');
    expect(decrypt(payload, key, aad)).toBe('sk-ant-123');
  });

  it('utilise un IV différent à chaque chiffrement', () => {
    const aad = secretAad('ws_1', 'x');
    expect(encrypt('v', key, aad).iv.equals(encrypt('v', key, aad).iv)).toBe(false);
  });

  it('refuse un chiffré déplacé vers un autre workspace', () => {
    const payload = encrypt('secret', key, secretAad('ws_1', 'k'));
    expect(() => decrypt(payload, key, secretAad('ws_2', 'k'))).toThrow();
  });

  it('refuse un chiffré altéré', () => {
    const aad = secretAad('ws_1', 'k');
    const payload = encrypt('secret', key, aad);
    payload.ciphertext[0] = payload.ciphertext[0]! ^ 0xff;
    expect(() => decrypt(payload, key, aad)).toThrow();
  });

  it('refuse une mauvaise clé maître', () => {
    const aad = secretAad('ws_1', 'k');
    expect(() => decrypt(encrypt('secret', key, aad), randomBytes(32), aad)).toThrow();
  });
});
