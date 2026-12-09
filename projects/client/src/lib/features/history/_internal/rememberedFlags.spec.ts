import { describe, expect, it } from 'vitest';
import { parseRememberedFlags } from './parseRememberedFlags.ts';
import { readHistoryDrawerOpen } from './readHistoryDrawerOpen.ts';
import { writeRememberedFlag } from './writeRememberedFlag.ts';

describe('util: readHistoryDrawerOpen', () => {
  it('should default to open at 1280px and wider', () => {
    expect(
      readHistoryDrawerOpen({ raw: null, slug: 'a', viewportWidth: 1280 }),
    ).toBe(true);
  });

  it('should default to closed below 1280px', () => {
    expect(
      readHistoryDrawerOpen({ raw: null, slug: 'a', viewportWidth: 1279 }),
    ).toBe(false);
  });

  it('should remember the choice per user', () => {
    const raw = JSON.stringify({ a: false, b: true });

    expect(readHistoryDrawerOpen({ raw, slug: 'a', viewportWidth: 1600 })).toBe(
      false,
    );
    expect(readHistoryDrawerOpen({ raw, slug: 'b', viewportWidth: 800 })).toBe(
      true,
    );
  });

  it('should fall back to the default for a user without an entry', () => {
    const raw = JSON.stringify({ a: false });

    expect(readHistoryDrawerOpen({ raw, slug: 'c', viewportWidth: 1600 })).toBe(
      true,
    );
  });

  it('should fall back to the default for corrupt storage', () => {
    for (const raw of ['{nope', '[1,2]', '{"a":"yes"}', '42']) {
      expect(
        readHistoryDrawerOpen({ raw, slug: 'a', viewportWidth: 1600 }),
      ).toBe(true);
    }
  });
});

describe('util: writeRememberedFlag', () => {
  it('should write the choice for the user', () => {
    const raw = writeRememberedFlag({ raw: null, slug: 'a', value: true });

    expect(JSON.parse(raw)).toEqual({ a: true });
  });

  it('should keep other users and replace the same user', () => {
    const first = writeRememberedFlag({ raw: null, slug: 'a', value: true });
    const second = writeRememberedFlag({
      raw: first,
      slug: 'b',
      value: false,
    });
    const third = writeRememberedFlag({
      raw: second,
      slug: 'a',
      value: false,
    });

    expect(JSON.parse(third)).toEqual({ a: false, b: false });
  });

  it('should overwrite corrupt storage', () => {
    const raw = writeRememberedFlag({ raw: '{nope', slug: 'a', value: true });

    expect(parseRememberedFlags(raw)).toEqual({ a: true });
  });
});
