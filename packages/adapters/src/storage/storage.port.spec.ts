import { describe, expect, it } from 'vitest';
import { workspaceObjectKey } from './storage.port.js';

describe('workspaceObjectKey', () => {
  it('préfixe toujours par le workspace', () => {
    expect(workspaceObjectKey('ws_1', 'generations', '/img.png')).toBe(
      'workspaces/ws_1/generations/img.png',
    );
  });

  it('refuse les remontées de chemin', () => {
    expect(() => workspaceObjectKey('ws_1', '../ws_2/secret')).toThrow();
  });
});
