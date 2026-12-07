import type { Snippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import { useSort } from './useSort.ts';

const tag = (() => {}) as unknown as Snippet;

describe('useSort', () => {
  it('should show the sort tag for a sort with a value', () => {
    expect(useSort('runtime').toTag(tag)).toBe(tag);
  });

  it('should keep the card metadata for the for you sort', () => {
    expect(useSort('for_you').toTag(tag)).toBeUndefined();
  });

  it('should keep the card metadata for the clean up sort', () => {
    expect(useSort('cleanup').toTag(tag)).toBeUndefined();
  });
});
