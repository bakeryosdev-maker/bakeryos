import { describe, it, expect } from 'vitest';
import { addDays, diffDays, formatISO, startOfDay, endOfDay } from './date';

describe('addDays', () => {
  it('adds positive days', () => {
    const d = new Date('2024-01-01');
    expect(addDays(d, 5).getDate()).toBe(6);
  });

  it('subtracts days', () => {
    const d = new Date('2024-01-10');
    expect(addDays(d, -3).getDate()).toBe(7);
  });
});

describe('diffDays', () => {
  it('calculates difference between dates', () => {
    expect(diffDays(new Date('2024-01-01'), new Date('2024-01-10'))).toBe(9);
  });

  it('returns negative for past dates', () => {
    expect(diffDays(new Date('2024-01-10'), new Date('2024-01-01'))).toBe(-9);
  });

  it('returns 0 for same date', () => {
    expect(diffDays(new Date('2024-01-01'), new Date('2024-01-01'))).toBe(0);
  });
});

describe('formatISO', () => {
  it('formats date as ISO string', () => {
    const d = new Date('2024-01-01');
    expect(formatISO(d)).toBe(d.toISOString());
  });
});

describe('startOfDay', () => {
  it('sets time to 00:00:00.000', () => {
    const d = new Date('2024-01-01T12:34:56.789Z');
    const result = startOfDay(d);
    expect(result.getHours()).toBe(0);
    expect(result.getMinutes()).toBe(0);
    expect(result.getSeconds()).toBe(0);
    expect(result.getMilliseconds()).toBe(0);
  });
});

describe('endOfDay', () => {
  it('sets time to 23:59:59.999', () => {
    const d = new Date('2024-01-01T12:34:56.789');
    const result = endOfDay(d);
    expect(result.getHours()).toBe(23);
    expect(result.getMinutes()).toBe(59);
    expect(result.getSeconds()).toBe(59);
    expect(result.getMilliseconds()).toBe(999);
  });
});
