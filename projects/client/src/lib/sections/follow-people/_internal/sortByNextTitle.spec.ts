import type { FollowedPerson } from '$lib/requests/models/FollowedPerson.ts';
import type { FollowedPersonTitle } from '$lib/requests/models/FollowedPersonTitle.ts';
import { MAX_DATE } from '$lib/utils/constants.ts';
import { describe, expect, it } from 'vitest';
import { sortByNextTitle } from './sortByNextTitle.ts';

const person = (id: number) => ({ person: { id } }) as FollowedPerson;
const releasedOn = (airDate: Date) =>
  ({ media: { airDate } }) as FollowedPersonTitle;

describe('sortByNextTitle', () => {
  it('should put the soonest title first, then undated ones, then nobody', () => {
    const sorted = sortByNextTitle(
      [person(1), person(2), person(3), person(4), person(5)],
      new Map([
        [2, releasedOn(MAX_DATE)],
        [3, releasedOn(new Date('2027-07-09'))],
        [4, releasedOn(new Date('2027-02-12'))],
      ]),
    );

    expect(sorted.map(({ person }) => person.id)).toEqual([4, 3, 2, 1, 5]);
  });
});
