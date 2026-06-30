import { describe, it, expect } from 'vitest';
import { ApiError, AuthError, NetworkError } from './errors';

describe('ApiError', () => {
  it('creates error with status and message', () => {
    const err = new ApiError(404, 'Not found', { path: '/test' });
    expect(err.status).toBe(404);
    expect(err.message).toBe('Not found');
    expect(err.data).toEqual({ path: '/test' });
    expect(err.name).toBe('ApiError');
  });

  it('creates error without data', () => {
    const err = new ApiError(500, 'Server error');
    expect(err.status).toBe(500);
    expect(err.data).toBeUndefined();
  });
});

describe('AuthError', () => {
  it('creates authentication error', () => {
    const err = new AuthError();
    expect(err.message).toBe('Authentication required');
    expect(err.name).toBe('AuthError');
  });
});

describe('NetworkError', () => {
  it('creates network error with message', () => {
    const err = new NetworkError('Connection refused');
    expect(err.message).toBe('Connection refused');
    expect(err.name).toBe('NetworkError');
  });
});
