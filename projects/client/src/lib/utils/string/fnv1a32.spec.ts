import { describe, expect, it } from 'vitest';
import { fnv1a32 } from './fnv1a32.ts';

describe('util: fnv1a32', () => {
  it('should match the reference FNV-1a 32-bit vectors', () => {
    expect(fnv1a32('')).toBe(0x811c9dc5);
    expect(fnv1a32('a')).toBe(0xe40c292c);
    expect(fnv1a32('foobar')).toBe(0xbf9cf968);
  });

  it('should hash the UTF-8 bytes of the input', () => {
    expect(fnv1a32('zoë')).toBe(0x4314427c);
  });
});
