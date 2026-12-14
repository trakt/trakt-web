import type { CreditedEpisode } from '$lib/requests/models/CreditedEpisode.ts';
import { EpisodeSiloMappedMock } from '$mocks/data/summary/episodes/silo/mapped/EpisodeSiloMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { filterCreditedEpisodes } from './filterCreditedEpisodes.ts';

const toCredit = (
  key: string,
  roles: Partial<Pick<CreditedEpisode, 'characters' | 'jobs'>>,
): CreditedEpisode => ({
  key,
  episode: EpisodeSiloMappedMock,
  characters: [],
  jobs: {},
  ...roles,
});

const produced = toCredit('produced', { jobs: { production: ['Producer'] } });
const actedAndProduced = toCredit('acted-and-produced', {
  characters: ['Cop 1'],
  jobs: { production: ['Producer'] },
});
const hosted = toCredit('hosted', { characters: ['Self - Host'] });

const episodes = [produced, actedAndProduced, hosted];

describe('util: filterCreditedEpisodes', () => {
  it('should keep every episode without a position', () => {
    expect(filterCreditedEpisodes({ episodes })).toEqual(episodes);
  });

  it('should only keep the episodes and roles of a cast position', () => {
    expect(filterCreditedEpisodes({ episodes, position: 'acting' })).toEqual([
      { ...actedAndProduced, jobs: {} },
    ]);
  });

  it('should tell appearances as self apart from acting', () => {
    expect(filterCreditedEpisodes({ episodes, position: 'self' })).toEqual([
      hosted,
    ]);
  });

  it('should only keep the episodes and roles of a crew position', () => {
    expect(
      filterCreditedEpisodes({ episodes, position: 'production' }),
    ).toEqual([produced, { ...actedAndProduced, characters: [] }]);
  });

  it('should keep every episode when none match the position', () => {
    expect(
      filterCreditedEpisodes({ episodes, position: 'created by' }),
    ).toEqual(episodes);
  });
});
