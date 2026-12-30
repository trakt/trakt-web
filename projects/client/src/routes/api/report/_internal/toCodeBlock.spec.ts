import { describe, expect, it } from 'vitest';
import { toCodeBlock } from './toCodeBlock.ts';

describe('util: toCodeBlock', () => {
  it('should wrap text in a fence', () => {
    expect(toCodeBlock('hello @harry')).toBe('```text\nhello @harry\n```');
  });

  it('should use a fence longer than any in the text', () => {
    expect(toCodeBlock('a\n````\nb')).toBe('`````text\na\n````\nb\n`````');
  });
});
