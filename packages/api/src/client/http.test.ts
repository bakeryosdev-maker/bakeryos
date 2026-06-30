import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createHttpClient } from './http';

describe('createHttpClient', () => {
  let originalFetch: typeof globalThis.fetch;

  beforeEach(() => {
    originalFetch = globalThis.fetch;
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  function mockOk(data: unknown) {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => data,
    });
  }

  function mockStatus(status: number, data?: unknown) {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: status >= 200 && status < 300,
      status,
      statusText: 'Error',
      json: async () => data ?? {},
    });
  }

  it('sends GET request', async () => {
    mockOk({ data: 'ok' });
    const client = createHttpClient({ baseUrl: 'http://api.test' });
    await client.get('/test');
    expect(globalThis.fetch).toHaveBeenCalledWith(
      'http://api.test/test',
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('sends POST request with body', async () => {
    mockOk({});
    const client = createHttpClient({ baseUrl: 'http://api.test' });
    await client.post('/test', { foo: 'bar' });
    expect(globalThis.fetch).toHaveBeenCalledWith(
      'http://api.test/test',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ foo: 'bar' }) }),
    );
  });

  it('sends PUT request', async () => {
    mockOk({});
    const client = createHttpClient({ baseUrl: 'http://api.test' });
    await client.put('/test/1', { name: 'updated' });
    expect(globalThis.fetch).toHaveBeenCalledWith(
      'http://api.test/test/1',
      expect.objectContaining({ method: 'PUT' }),
    );
  });

  it('sends PATCH request', async () => {
    mockOk({});
    const client = createHttpClient({ baseUrl: 'http://api.test' });
    await client.patch('/test/1', { status: 'done' });
    expect(globalThis.fetch).toHaveBeenCalledWith(
      'http://api.test/test/1',
      expect.objectContaining({ method: 'PATCH' }),
    );
  });

  it('sends DELETE request', async () => {
    mockOk({});
    const client = createHttpClient({ baseUrl: 'http://api.test' });
    await client.delete('/test/1');
    expect(globalThis.fetch).toHaveBeenCalledWith(
      'http://api.test/test/1',
      expect.objectContaining({ method: 'DELETE' }),
    );
  });

  it('includes auth token from getAccessToken', async () => {
    const client = createHttpClient({
      baseUrl: 'http://api.test',
      getAccessToken: async () => 'token123',
    });
    mockOk({ data: 'ok' });
    await client.get('/test');
    expect(globalThis.fetch).toHaveBeenCalledWith(
      'http://api.test/test',
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer token123' }),
      }),
    );
  });

  it('throws AuthError on 401', async () => {
    mockStatus(401);
    const client = createHttpClient({ baseUrl: 'http://api.test' });
    await expect(client.get('/test')).rejects.toThrow('Authentication required');
  });

  it('throws ApiError on non-ok response', async () => {
    mockStatus(500, { message: 'Internal error' });
    const client = createHttpClient({ baseUrl: 'http://api.test' });
    await expect(client.get('/test')).rejects.toThrow('Internal error');
  });

  it('throws NetworkError on fetch failure', async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new Error('connect ECONNREFUSED'));
    const client = createHttpClient({ baseUrl: 'http://api.test' });
    await expect(client.get('/test')).rejects.toThrow('connect ECONNREFUSED');
  });

  it('executes request interceptors', async () => {
    mockOk({});
    const client = createHttpClient({ baseUrl: 'http://api.test' });
    client.addRequestInterceptor((config) => ({
      ...config,
      headers: { ...config.headers, 'X-Custom': 'value' },
    }));
    await client.get('/test');
    const callArgs = (globalThis.fetch as ReturnType<typeof vi.fn>).mock.calls[0][1];
    expect(callArgs.headers['X-Custom']).toBe('value');
  });

  it('executes response interceptors', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ data: 'original' }),
    });
    const client = createHttpClient({ baseUrl: 'http://api.test' });
    client.addResponseInterceptor(async (res) => {
      await res.json();
      return Object.assign(res, { json: async () => ({ data: 'intercepted' }) });
    });
    const result = await client.get('/test');
    expect(result).toEqual({ data: 'intercepted' });
  });

  it('returns undefined for 204 No Content', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 204,
      json: async () => { throw new Error('should not be called'); },
    });
    const client = createHttpClient({ baseUrl: 'http://api.test' });
    const result = await client.delete('/test/1');
    expect(result).toBeUndefined();
  });
});
