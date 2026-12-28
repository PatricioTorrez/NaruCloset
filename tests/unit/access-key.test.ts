import { describe, expect, it } from 'vitest';
import { accessFingerprint, isValidCookie, isValidKey } from '@/lib/auth/access-key';

const KEY = 'llave-de-prueba-larga-0123456789';

describe('enlace secreto del panel', () => {
  it('sin llave configurada queda desactivado', async () => expect(await accessFingerprint('')).toBeNull());
  it('una llave corta falla en lugar de dejar el panel abierto', async () => {
    await expect(accessFingerprint('corta')).rejects.toThrow('24');
  });
  it('acepta solo la llave exacta y la cookie nunca la contiene', async () => {
    const expected = (await accessFingerprint(KEY))!;
    expect(expected).not.toContain(KEY);
    expect(await isValidKey(KEY, expected)).toBe(true);
    expect(await isValidKey(`${KEY}x`, expected)).toBe(false);
    expect(await isValidKey(null, expected)).toBe(false);
    expect(isValidCookie(expected, expected)).toBe(true);
    expect(isValidCookie(KEY, expected)).toBe(false);
    expect(isValidCookie(undefined, expected)).toBe(false);
  });
});
