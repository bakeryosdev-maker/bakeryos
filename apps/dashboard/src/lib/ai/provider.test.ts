import { describe, it, expect } from 'vitest';
import { createProvider } from './provider';

const config = { apiKey: 'test-key', baseUrl: 'https://fake-api.test/v1', model: 'test-model' };

describe('createProvider', () => {
  describe('chat', () => {
    it('sends correct request and returns response text', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({
          choices: [{ message: { content: 'Hello from AI' } }],
        }),
      });

      const provider = createProvider(config);
      const result = await provider.chat([{ role: 'user', content: 'Hi' }]);

      expect(result).toBe('Hello from AI');
      expect(global.fetch).toHaveBeenCalledWith(
        'https://fake-api.test/v1/chat/completions',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            Authorization: 'Bearer test-key',
          }),
        }),
      );
    });

    it('throws on non-ok response', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
        text: () => Promise.resolve('Unauthorized'),
      });

      const provider = createProvider(config);
      await expect(provider.chat([{ role: 'user', content: 'Hi' }])).rejects.toThrow('401');
    });
  });

  describe('chatJSON', () => {
    it('parses JSON response', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({
          choices: [{ message: { content: '{"ok": true}' } }],
        }),
      });

      const provider = createProvider(config);
      const result = await provider.chatJSON<{ ok: boolean }>([{ role: 'user', content: 'test' }]);
      expect(result.ok).toBe(true);
    });

    it('strips markdown code fences from response', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({
          choices: [{ message: { content: '```json\n{"key": "value"}\n```' } }],
        }),
      });

      const provider = createProvider(config);
      const result = await provider.chatJSON<{ key: string }>([{ role: 'user', content: 'test' }]);
      expect(result.key).toBe('value');
    });
  });
});
