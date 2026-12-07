const AUTH_STORAGE_KEYS = [
  'cms-auth-token',
  'cms-user',
  'authToken',
  'token',
  'jwt',
] as const;

/**
 * Decodes a JWT payload and returns true when its numeric `exp` claim is at or
 * before `nowMs`. Non-JWT strings or malformed payloads return false so server
 * verification remains authoritative.
 */
export function isJwtExpired(
  token: string | null | undefined,
  nowMs = Date.now(),
): boolean {
  if (!token) return true;
  const parts = token.split('.');
  if (parts.length !== 3) return false;

  try {
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const json =
      typeof atob === 'function'
        ? atob(padded)
        : Buffer.from(padded, 'base64').toString('utf8');
    const payload = JSON.parse(json) as { exp?: unknown };
    if (typeof payload.exp !== 'number' || !Number.isFinite(payload.exp)) {
      return false;
    }
    return payload.exp * 1000 <= nowMs;
  } catch {
    return false;
  }
}

/**
 * Clears all CMS authentication keys from localStorage safely.
 */
export function clearStoredAuthTokens(): void {
  if (typeof localStorage === 'undefined') return;
  try {
    for (const key of AUTH_STORAGE_KEYS) {
      localStorage.removeItem(key);
    }
  } catch (error) {
    console.error('Error clearing tokens:', error);
  }
}
