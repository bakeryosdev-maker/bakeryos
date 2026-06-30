import { describe, it, expect } from 'vitest';
import { APP_NAME, PAGINATION, ROLES, LIMITS } from './constants';

describe('constants', () => {
  it('APP_NAME is BakeryOS', () => {
    expect(APP_NAME).toBe('BakeryOS');
  });

  it('PAGINATION has defaults', () => {
    expect(PAGINATION.defaultPageSize).toBe(20);
    expect(PAGINATION.maxPageSize).toBe(100);
  });

  it('ROLES has admin, manager, staff', () => {
    expect(ROLES).toEqual(['admin', 'manager', 'staff']);
  });

  it('LIMITS are defined', () => {
    expect(LIMITS.maxFileSize).toBe(10 * 1024 * 1024);
    expect(LIMITS.maxUploadFiles).toBe(10);
    expect(LIMITS.maxLoginAttempts).toBe(5);
    expect(LIMITS.sessionTimeout).toBe(60 * 60 * 24 * 7);
  });
});
