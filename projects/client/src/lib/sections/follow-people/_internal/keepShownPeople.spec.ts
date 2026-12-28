import { describe, expect, it } from 'vitest';
import { keepShownPeople } from './keepShownPeople.ts';
import type { FollowedPersonWithTitle } from './sortByNextTitle.ts';

const people = (...ids: number[]) =>
  ids.map((id) => ({ person: { id } }) as FollowedPersonWithTitle);

const toIds = (shown: FollowedPersonWithTitle[]) =>
  shown.map(({ person }) => person.id);

describe('keepShownPeople', () => {
  it('should show everyone the first time', () => {
    expect(toIds(keepShownPeople([], people(1, 2)))).toEqual([1, 2]);
  });

  it('should keep someone unfollowed in the same place', () => {
    expect(toIds(keepShownPeople(people(1, 2, 3), people(1, 3)))).toEqual([
      1, 2, 3,
    ]);
  });

  it('should keep the order when the latest one differs', () => {
    expect(toIds(keepShownPeople(people(1, 2, 3), people(3, 2, 1)))).toEqual([
      1, 2, 3,
    ]);
  });

  it('should put someone newly followed first', () => {
    expect(toIds(keepShownPeople(people(1, 2), people(1, 2, 4)))).toEqual([
      4, 1, 2,
    ]);
  });
});
