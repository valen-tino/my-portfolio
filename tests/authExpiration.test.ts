import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import { isJwtExpired, clearStoredAuthTokens } from '../src/utils/jwt';
import { AuthService } from '../src/cms/auth';

const require = createRequire(import.meta.url);
const jwt = require('jsonwebtoken');
const { authMiddleware } = require('../server/middleware/auth');

function createMockRes() {
  const res: any = {
    statusCode: 200,
    payload: null,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(data: unknown) {
      this.payload = data;
      return this;
    },
  };
  return res;
}

describe('JWT Expiration Handling (Client & Server)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('detects expired vs valid JWTs accurately and handles non-JWT strings safely', () => {
    const expiredToken = jwt.sign({ userId: 'u1' }, 'test-secret', { expiresIn: -60 });
    const validToken = jwt.sign({ userId: 'u1' }, 'test-secret', { expiresIn: 3600 });

    expect(isJwtExpired(expiredToken)).toBe(true);
    expect(isJwtExpired(validToken)).toBe(false);
    expect(isJwtExpired(null)).toBe(true);
    expect(isJwtExpired('plain-mock-token')).toBe(false);
  });

  it('AuthService.isAuthenticated clears expired tokens from localStorage and returns false', () => {
    const expiredToken = jwt.sign({ userId: 'u1' }, 'test-secret', { expiresIn: -10 });
    localStorage.setItem('cms-auth-token', expiredToken);
    localStorage.setItem('cms-user', JSON.stringify({ email: 'admin@example.com' }));

    expect(AuthService.isAuthenticated()).toBe(false);
    expect(localStorage.getItem('cms-auth-token')).toBeNull();
    expect(localStorage.getItem('cms-user')).toBeNull();
  });

  it('AuthService.isAuthenticated returns true for a non-expired JWT and clearStoredAuthTokens wipes keys', () => {
    const validToken = jwt.sign({ userId: 'u1' }, 'test-secret', { expiresIn: 3600 });
    localStorage.setItem('cms-auth-token', validToken);

    expect(AuthService.isAuthenticated()).toBe(true);

    clearStoredAuthTokens();
    expect(localStorage.getItem('cms-auth-token')).toBeNull();
  });

  it('server authMiddleware returns 401 TOKEN_EXPIRED without console.error stack trace on expired JWT', async () => {
    const secret =
      process.env.JWT_SECRET ||
      '4Z3lRYx7O5uKGZj2MICiWgVaYLv5RVy5uFwQFdi2GHqA2fEwTn32KUgINetfR1hY';
    const expiredToken = jwt.sign({ userId: 'u1' }, secret, { expiresIn: -30 });

    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const req = {
      header: (name: string) =>
        name.toLowerCase() === 'authorization' ? `Bearer ${expiredToken}` : undefined,
    };
    const res = createMockRes();
    const next = vi.fn();

    await authMiddleware(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.statusCode).toBe(401);
    expect(res.payload).toEqual({
      success: false,
      code: 'TOKEN_EXPIRED',
      message: 'Token expired. Please sign in again.',
    });
    expect(errorSpy).not.toHaveBeenCalled();
    expect(warnSpy).toHaveBeenCalledTimes(1);
  });
});
