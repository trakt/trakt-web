import { describe, expect, it } from 'vitest';
import { toRevealedSlugs } from './toRevealedSlugs.ts';

describe('util: toRevealedSlugs', () => {
  it('should keep the stored slugs', () => {
    expect(toRevealedSlugs(['magnea', 'sefer'])).to.deep.equal([
      'magnea',
      'sefer',
    ]);
  });

  it('should drop anything that is not a slug', () => {
    expect(
      toRevealedSlugs(['magnea', 4, null, '', { slug: 'v' }]),
    ).to.deep.equal(['magnea']);
  });

  it('should start empty when storage holds something else', () => {
    expect(toRevealedSlugs({ magnea: true })).to.deep.equal([]);
    expect(toRevealedSlugs(null)).to.deep.equal([]);
  });
});
