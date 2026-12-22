import { describe, expect, it } from 'vitest';
import { toEpisodePageTitle } from './toEpisodePageTitle.ts';

describe('util: toEpisodePageTitle', () => {
  it('should lead with the show and pad the episode number', () => {
    expect(
      toEpisodePageTitle({
        showTitle: 'Silo',
        episodeTitle: 'Freedom Day',
        season: 1,
        number: 1,
      }),
    ).to.equal('Silo 1x01: Freedom Day');
  });

  it('should keep long episode numbers as is', () => {
    expect(
      toEpisodePageTitle({
        showTitle: 'One Piece',
        episodeTitle: 'Luffy',
        season: 21,
        number: 1000,
      }),
    ).to.equal('One Piece 21x1000: Luffy');
  });
});
