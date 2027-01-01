import { describe, expect, it } from 'vitest';
import { countWords } from './countWords.ts';

describe('util: countWords', () => {
  it('should count words across any white space', () => {
    expect(countWords('  one two\n three ')).toBe(3);
  });

  it('should count no words in an empty text', () => {
    expect(countWords(' ')).toBe(0);
  });
});
