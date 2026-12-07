import { describe, expect, it } from 'vitest';
import { toListRuntime } from './toListRuntime.ts';

describe('toListRuntime', () => {
  it('keeps minutes under an hour', () => {
    expect(toListRuntime(42, 'en')).toBe('42m');
  });

  it('drops minutes once the total passes an hour', () => {
    expect(toListRuntime(2080, 'en')).toBe('1d 10h');
  });

  it('keeps days for huge lists', () => {
    expect(toListRuntime(52_000, 'en')).toBe('36d 2h');
  });
});
