import { describe, it, expect } from 'vitest';
import { slugify, truncate, capitalize, pluralize } from './string';

describe('slugify', () => {
  it('converts to lowercase slug', () => {
    expect(slugify('Hello World')).toBe('hello-world');
  });

  it('removes special characters', () => {
    expect(slugify('Hello! World?')).toBe('hello-world');
  });

  it('handles multiple spaces and dashes', () => {
    expect(slugify('  Hello   World  ')).toBe('hello-world');
  });

  it('returns empty string for empty input', () => {
    expect(slugify('')).toBe('');
  });
});

describe('truncate', () => {
  it('returns text unchanged if shorter than max', () => {
    expect(truncate('hello', 10)).toBe('hello');
  });

  it('truncates and appends suffix', () => {
    expect(truncate('hello world', 5)).toBe('hello...');
  });

  it('uses custom suffix', () => {
    expect(truncate('hello world', 5, '…')).toBe('hello…');
  });

  it('handles exact length', () => {
    expect(truncate('hello', 5)).toBe('hello');
  });
});

describe('capitalize', () => {
  it('capitalizes first letter', () => {
    expect(capitalize('hello')).toBe('Hello');
  });

  it('lowercases rest of string', () => {
    expect(capitalize('hELLO')).toBe('Hello');
  });

  it('handles single character', () => {
    expect(capitalize('a')).toBe('A');
  });

  it('handles empty string', () => {
    expect(capitalize('')).toBe('');
  });
});

describe('pluralize', () => {
  it('returns singular for count 1', () => {
    expect(pluralize(1, 'apple')).toBe('apple');
  });

  it('returns plural for count 0', () => {
    expect(pluralize(0, 'apple')).toBe('apples');
  });

  it('returns plural for count > 1', () => {
    expect(pluralize(5, 'apple')).toBe('apples');
  });

  it('uses custom plural', () => {
    expect(pluralize(3, 'child', 'children')).toBe('children');
  });
});
