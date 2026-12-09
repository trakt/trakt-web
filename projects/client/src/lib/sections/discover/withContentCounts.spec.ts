import { describe, expect, it } from 'vitest';
import { withContentCounts } from './withContentCounts.ts';

const options = [
  { value: 'media', text: 'Media' },
  { value: 'show', text: 'Shows' },
  { value: 'movie', text: 'Movies' },
];

describe('util: withContentCounts', () => {
  it('should leave options untouched without counts', () => {
    expect(withContentCounts(options, undefined)).toEqual(options);
  });

  it('should only add counts that are present', () => {
    const result = withContentCounts(options, { media: 12, movie: 0 });

    expect(result.map((option) => option.count)).toEqual([12, undefined, 0]);
  });
});
