import { describe, expect, it } from 'vitest';
import { pickSmartListsOption } from './pickSmartListsOption.ts';

describe('util: pickSmartListsOption', () => {
  it('should open on yours when the user has smart lists', () => {
    expect(pickSmartListsOption({ chosen: null, hasLists: true })).toBe(
      'yours',
    );
  });

  it('should open on official when the user has no smart lists', () => {
    expect(pickSmartListsOption({ chosen: null, hasLists: false })).toBe(
      'official',
    );
  });

  it('should keep the explicit choice over the default', () => {
    expect(pickSmartListsOption({ chosen: 'yours', hasLists: false })).toBe(
      'yours',
    );
    expect(pickSmartListsOption({ chosen: 'official', hasLists: true })).toBe(
      'official',
    );
  });
});
