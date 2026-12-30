import { describe, expect, it } from 'vitest';
import { toInlineCode } from './toInlineCode.ts';

describe('util: toInlineCode', () => {
  it('should keep the text on one line', () => {
    expect(toInlineCode('one\r\ntwo')).toBe('`one two`');
  });

  it('should replace backticks', () => {
    expect(toInlineCode('a`b')).toBe("`a'b`");
  });
});
