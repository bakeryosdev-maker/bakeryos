import { describe, it, expect } from 'vitest';
import { clamp, round, randomInRange, randomInt } from './number';

describe('clamp', () => {
  it('clamps to min', () => {
    expect(clamp(5, 10, 20)).toBe(10);
  });

  it('clamps to max', () => {
    expect(clamp(25, 10, 20)).toBe(20);
  });

  it('returns value if in range', () => {
    expect(clamp(15, 10, 20)).toBe(15);
  });
});

describe('round', () => {
  it('rounds to default 2 decimals', () => {
    expect(round(1.2345)).toBe(1.23);
  });

  it('rounds to specified decimals', () => {
    expect(round(1.2345, 1)).toBe(1.2);
  });

  it('rounds up correctly', () => {
    expect(round(1.235, 2)).toBe(1.24);
  });

  it('rounds to zero decimals', () => {
    expect(round(1.5, 0)).toBe(2);
  });
});

describe('randomInRange', () => {
  it('returns a number within range', () => {
    const result = randomInRange(5, 10);
    expect(result).toBeGreaterThanOrEqual(5);
    expect(result).toBeLessThanOrEqual(10);
  });
});

describe('randomInt', () => {
  it('returns an integer within range', () => {
    const result = randomInt(1, 5);
    expect(Number.isInteger(result)).toBe(true);
    expect(result).toBeGreaterThanOrEqual(1);
    expect(result).toBeLessThanOrEqual(5);
  });

  it('includes max boundary', () => {
    const results = new Set(Array.from({ length: 100 }, () => randomInt(1, 1)));
    expect(results.has(1)).toBe(true);
  });
});
