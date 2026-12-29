import { describe, expect, it } from 'vitest';
import { isShareType } from './isShareType.ts';

describe('util: isShareType', () => {
  it.each(['open-graph', 'feed', 'story'])('should accept %s', (value) => {
    expect(isShareType(value)).toBe(true);
  });

  it.each(['', 'poster', 'constructor', 'toString', '__proto__'])(
    'should reject "%s"',
    (value) => {
      expect(isShareType(value)).toBe(false);
    },
  );
});
