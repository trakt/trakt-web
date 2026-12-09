import type {
  MediaCredit,
  MediaCredits,
} from '$lib/requests/models/MediaCredits.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toPersonCreditRoles } from './toPersonCreditRoles.ts';

const cast: MediaCredit = {
  type: 'cast',
  key: MovieHereticMappedMock.key,
  character: 'Sister Barnes',
  media: MovieHereticMappedMock,
};

const crew: MediaCredit = {
  type: 'crew',
  key: ShowSiloMappedMock.key,
  job: 'Director',
  media: ShowSiloMappedMock,
};

describe('util: toPersonCreditRoles', () => {
  it('should count movies and shows per department, busiest first', () => {
    const movies: MediaCredits = new Map([
      ['directing', [cast]],
      ['acting', [cast, cast]],
    ]);
    const shows: MediaCredits = new Map([['acting', [crew]]]);

    expect(toPersonCreditRoles({ movies, shows })).to.deep.equal([
      { position: 'acting', movies: 2, shows: 1 },
      { position: 'directing', movies: 1, shows: 0 },
    ]);
  });

  it('should leave out departments without credits', () => {
    const movies: MediaCredits = new Map([['writing', []]]);

    expect(toPersonCreditRoles({ movies, shows: null })).to.deep.equal([]);
  });
});
