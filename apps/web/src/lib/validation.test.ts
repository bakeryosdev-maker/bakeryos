import { describe, it, expect } from 'vitest';
import { parseBody, uuidSchema, entityIdSchema, requiredNameSchema } from '@/lib/validation';

describe('parseBody', () => {
  it('parses valid JSON body', async () => {
    const request = { json: () => Promise.resolve({ name: 'Test' }) } as Request;
    const { data, error } = await parseBody(request, requiredNameSchema);
    expect(error).toBeNull();
    expect(data.name).toBe('Test');
  });

  it('returns error for invalid JSON', async () => {
    const request = { json: () => Promise.reject(new Error('Invalid JSON')) } as unknown as Request;
    const { data, error } = await parseBody(request, requiredNameSchema);
    expect(data).toBeNull();
    expect(error).not.toBeNull();
    expect(error!.message).toBe('Invalid JSON body');
  });

  it('returns validation error for missing required fields', async () => {
    const request = { json: () => Promise.resolve({}) } as Request;
    const { data, error } = await parseBody(request, requiredNameSchema);
    expect(data).toBeNull();
    expect(error).not.toBeNull();
    expect(error!.message).toBe('Validation failed');
  });

  it('returns validation error for wrong types', async () => {
    const request = { json: () => Promise.resolve({ name: 123 }) } as Request;
    const { data, error } = await parseBody(request, requiredNameSchema);
    expect(data).toBeNull();
    expect(error).not.toBeNull();
  });
});

describe('uuidSchema', () => {
  it('accepts valid UUIDs', () => {
    expect(uuidSchema.safeParse('550e8400-e29b-41d4-a716-446655440000').success).toBe(true);
  });

  it('rejects invalid UUIDs', () => {
    expect(uuidSchema.safeParse('not-a-uuid').success).toBe(false);
    expect(uuidSchema.safeParse('').success).toBe(false);
  });
});

describe('entityIdSchema', () => {
  it('accepts object with id', () => {
    const result = entityIdSchema.safeParse({ id: 'abc-123' });
    expect(result.success).toBe(true);
  });

  it('rejects object without id', () => {
    const result = entityIdSchema.safeParse({ name: 'test' });
    expect(result.success).toBe(false);
  });
});

describe('requiredNameSchema', () => {
  it('accepts object with name', () => {
    const result = requiredNameSchema.safeParse({ name: 'Test Product' });
    expect(result.success).toBe(true);
  });

  it('rejects empty name', () => {
    const result = requiredNameSchema.safeParse({ name: '' });
    expect(result.success).toBe(false);
  });

  it('rejects missing name', () => {
    const result = requiredNameSchema.safeParse({});
    expect(result.success).toBe(false);
  });
});
