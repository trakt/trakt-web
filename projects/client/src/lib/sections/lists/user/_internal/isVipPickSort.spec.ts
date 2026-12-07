import { describe, expect, it } from 'vitest';
import { isVipPickSort } from './isVipPickSort.ts';

describe('util: isVipPickSort', () => {
  it('should be true for for you and clean up', () => {
    expect(isVipPickSort('for_you')).toBe(true);
    expect(isVipPickSort('cleanup')).toBe(true);
  });

  it('should be false for every other sort', () => {
    expect(isVipPickSort('runtime')).toBe(false);
    expect(isVipPickSort('added')).toBe(false);
    expect(isVipPickSort(undefined)).toBe(false);
  });
});
