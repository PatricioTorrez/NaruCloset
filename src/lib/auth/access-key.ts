/**
 * Enlace secreto del panel (D-046). Con ADMIN_ACCESS_KEY definida, /admin responde 404 a quien no tenga
 * una sesión o haya entrado antes con el enlace /admin/login?llave=…  Es una capa extra: la barrera real
 * siguen siendo la contraseña, el rol verificado en el servidor y RLS.
 * La cookie guarda una huella de la llave, nunca la llave; al cambiarla, los accesos anteriores dejan de servir.
 */
export const ACCESS_COOKIE = 'naru_panel';
export const ACCESS_PARAM = 'llave';
export const ACCESS_MAX_AGE = 60 * 60 * 24 * 90;
const MIN_LENGTH = 24;

async function sha256(text: string): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Compara huellas de largo fijo sin cortar en la primera diferencia. */
function sameHash(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Valor esperado de la cookie, o null si la protección no está activada. Una llave demasiado corta es un error, no «sin llave». */
export async function accessFingerprint(key = process.env.ADMIN_ACCESS_KEY): Promise<string | null> {
  if (!key) return null;
  if (key.length < MIN_LENGTH) throw new Error(`ADMIN_ACCESS_KEY debe tener al menos ${MIN_LENGTH} caracteres. Genere una con: npm run access-key`);
  return sha256(`naru-panel:${key}`);
}

export async function isValidKey(candidate: string | null, expected: string): Promise<boolean> {
  return candidate !== null && sameHash(await sha256(`naru-panel:${candidate}`), expected);
}

export function isValidCookie(value: string | undefined, expected: string): boolean {
  return value !== undefined && sameHash(value, expected);
}
