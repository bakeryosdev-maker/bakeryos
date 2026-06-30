import { describe, it, expect } from 'vitest';
import { formatCurrency, formatDate, formatPercentage } from './format';

describe('formatCurrency', () => {
  it('formats USD by default', () => {
    expect(formatCurrency(1234.56)).toContain('1,234.56');
  });

  it('formats with specified currency', () => {
    const result = formatCurrency(50, 'EUR');
    expect(result).toContain('50');
    expect(result).toContain('€');
  });

  it('handles zero', () => {
    expect(formatCurrency(0)).toContain('0');
  });
});

describe('formatDate', () => {
  it('formats a date string', () => {
    const result = formatDate('2024-01-15');
    expect(result).toContain('2024');
    expect(result).toContain('Jan');
  });

  it('formats a Date object', () => {
    const result = formatDate(new Date('2024-06-01'));
    expect(result).toContain('2024');
  });
});

describe('formatPercentage', () => {
  it('formats decimal as percentage', () => {
    expect(formatPercentage(0.25)).toBe('25.0%');
  });

  it('handles custom decimals', () => {
    expect(formatPercentage(0.3333, 2)).toBe('33.33%');
  });

  it('handles zero', () => {
    expect(formatPercentage(0)).toBe('0.0%');
  });

  it('handles values over 1', () => {
    expect(formatPercentage(1.5)).toBe('150.0%');
  });
});
