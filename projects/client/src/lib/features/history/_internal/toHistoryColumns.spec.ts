import { describe, expect, it } from 'vitest';
import { toHistoryColumns } from './toHistoryColumns.ts';

describe('util: toHistoryColumns', () => {
  it('should use 2 columns on phones', () => {
    expect(toHistoryColumns({ layout: 'phone', isDrawerOpen: false })).toBe(2);
  });

  it('should use 3 columns on tablets', () => {
    expect(toHistoryColumns({ layout: 'tablet', isDrawerOpen: false })).toBe(3);
  });

  it('should use 4 columns on web with the drawer open', () => {
    expect(toHistoryColumns({ layout: 'web', isDrawerOpen: true })).toBe(4);
  });

  it('should use 5 columns on web with the drawer hidden', () => {
    expect(toHistoryColumns({ layout: 'web', isDrawerOpen: false })).toBe(5);
  });
});
