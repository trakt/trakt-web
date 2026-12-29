import { describe, expect, it } from 'vitest';
import { toShortName } from './toShortName.ts';

const user = (username: string, full: string) => ({
  username,
  name: { full, first: full.split(' ').at(0) ?? '', last: '' },
});

describe('toShortName', () => {
  const sam = user('sam', 'Sam Carter');
  const otherSam = user('samwise', 'Sam Gamgee');
  const anonymous = user('neo', '');

  it('should use the first name', () => {
    expect(toShortName(sam, [sam, anonymous])).toBe('Sam');
  });

  it('should keep the full name when two people share a first name', () => {
    expect(toShortName(sam, [sam, otherSam])).toBe('Sam Carter');
  });

  it('should fall back to the username without a name', () => {
    expect(toShortName(anonymous, [anonymous])).toBe('@neo');
  });
});
