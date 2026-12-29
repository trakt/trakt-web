import { PersonGrantMovieCreditsMappedMock } from '$mocks/data/people/mapped/PersonGrantMovieCreditsMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toPositionedCredits } from './toPositionedCredits.ts';

describe('toPositionedCredits', () => {
  it('should pair every credit with its position', () => {
    const credits = toPositionedCredits(PersonGrantMovieCreditsMappedMock);
    const [position, entries] =
      Array.from(PersonGrantMovieCreditsMappedMock.entries()).at(0) ?? [];

    expect(credits.at(0)).toEqual({ position, credit: entries?.at(0) });
  });

  it('should be empty before the credits load', () => {
    expect(toPositionedCredits(undefined)).toEqual([]);
  });
});
