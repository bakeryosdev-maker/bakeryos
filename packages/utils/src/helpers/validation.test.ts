import { describe, it, expect } from 'vitest';
import { isValidEmail, isValidPhone, isValidUrl, isValidPostalCode, isValidPassword } from './validation';

describe('isValidEmail', () => {
  it('accepts valid emails', () => {
    expect(isValidEmail('test@example.com')).toBe(true);
    expect(isValidEmail('user.name+tag@domain.co.uk')).toBe(true);
  });

  it('rejects invalid emails', () => {
    expect(isValidEmail('')).toBe(false);
    expect(isValidEmail('notanemail')).toBe(false);
    expect(isValidEmail('@domain.com')).toBe(false);
    expect(isValidEmail('user@')).toBe(false);
  });
});

describe('isValidPhone', () => {
  it('accepts valid phone numbers', () => {
    expect(isValidPhone('+1234567890')).toBe(true);
    expect(isValidPhone('555-123-4567')).toBe(true);
    expect(isValidPhone('(555) 123-4567')).toBe(true);
  });

  it('rejects invalid phone numbers', () => {
    expect(isValidPhone('')).toBe(false);
    expect(isValidPhone('12')).toBe(false);
  });
});

describe('isValidUrl', () => {
  it('accepts valid URLs', () => {
    expect(isValidUrl('https://example.com')).toBe(true);
    expect(isValidUrl('http://localhost:3000')).toBe(true);
    expect(isValidUrl('https://api.example.com/path?q=1')).toBe(true);
  });

  it('rejects invalid URLs', () => {
    expect(isValidUrl('')).toBe(false);
    expect(isValidUrl('not-a-url')).toBe(false);
  });
});

describe('isValidPostalCode', () => {
  it('accepts 5-digit ZIP codes', () => {
    expect(isValidPostalCode('12345')).toBe(true);
  });

  it('accepts ZIP+4 codes', () => {
    expect(isValidPostalCode('12345-6789')).toBe(true);
  });

  it('rejects invalid codes', () => {
    expect(isValidPostalCode('')).toBe(false);
    expect(isValidPostalCode('123')).toBe(false);
    expect(isValidPostalCode('ABCDE')).toBe(false);
  });
});

describe('isValidPassword', () => {
  it('accepts passwords meeting minimum length', () => {
    expect(isValidPassword('abcdef')).toBe(true);
    expect(isValidPassword('abcdefgh')).toBe(true);
  });

  it('rejects short passwords', () => {
    expect(isValidPassword('abc')).toBe(false);
  });

  it('uses custom minimum length', () => {
    expect(isValidPassword('abc', 3)).toBe(true);
    expect(isValidPassword('ab', 3)).toBe(false);
  });
});
