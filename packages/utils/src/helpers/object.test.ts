import { describe, it, expect } from 'vitest';
import { pick, omit, deepClone, deepMerge } from './object';

describe('pick', () => {
  it('picks specified keys', () => {
    const obj = { a: 1, b: 2, c: 3 };
    expect(pick(obj, ['a', 'c'])).toEqual({ a: 1, c: 3 });
  });

  it('returns empty object when no keys match', () => {
    expect(pick({ a: 1 } as Record<string, unknown>, ['b' as never])).toEqual({});
  });
});

describe('omit', () => {
  it('omits specified keys', () => {
    const obj = { a: 1, b: 2, c: 3 };
    expect(omit(obj, ['b'])).toEqual({ a: 1, c: 3 });
  });

  it('returns same object when omitting non-existent keys', () => {
    const obj = { a: 1 };
    expect(omit(obj, ['b' as never])).toEqual({ a: 1 });
  });
});

describe('deepClone', () => {
  it('creates a deep copy', () => {
    const obj = { a: { b: [1, 2, { c: 3 }] } };
    const clone = deepClone(obj);
    expect(clone).toEqual(obj);
    expect(clone).not.toBe(obj);
    expect((clone as Record<string, unknown>).a).not.toBe(obj.a);
  });

  it('handles null and primitives', () => {
    expect(deepClone(null)).toBe(null);
    expect(deepClone(42)).toBe(42);
    expect(deepClone('hello')).toBe('hello');
  });
});

describe('deepMerge', () => {
  it('merges two flat objects', () => {
    const target: Record<string, unknown> = { a: 1 };
    expect(deepMerge(target, { b: 2 })).toEqual({ a: 1, b: 2 });
  });

  it('deeply merges nested objects', () => {
    const target: Record<string, unknown> = { a: { b: 1, c: 2 } };
    const source: Record<string, unknown> = { a: { b: 10, d: 3 } };
    expect(deepMerge(target, source)).toEqual({ a: { b: 10, c: 2, d: 3 } });
  });

  it('overrides with source on conflict', () => {
    const target: Record<string, unknown> = { a: 1 };
    expect(deepMerge(target, { a: 2 })).toEqual({ a: 2 });
  });
});
