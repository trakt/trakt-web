import { describe, expect, it } from 'vitest';
import { toSocialTarget } from './toSocialTarget.ts';

describe('toSocialTarget', () => {
  it('should read a movie page', () => {
    expect(toSocialTarget('/movies/dune-2021')).toEqual({
      type: 'movie',
      slug: 'dune-2021',
    });
  });

  it('should read an episode page', () => {
    expect(toSocialTarget('/shows/silo/seasons/2/episodes/10')).toEqual({
      type: 'episode',
      slug: 'silo',
      season: 2,
      episode: 10,
    });
  });

  it.each(['/shows/silo', '/shows/silo/seasons/2', '/people/pugh', '/'])(
    'should have no target for %s',
    (path) => {
      expect(toSocialTarget(path)).toBeNull();
    },
  );
});
