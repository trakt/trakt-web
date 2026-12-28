import type { FollowedPersonWithTitle } from './sortByNextTitle.ts';

export function keepShownPeople(
  shown: ReadonlyArray<FollowedPersonWithTitle>,
  latest: ReadonlyArray<FollowedPersonWithTitle>,
): FollowedPersonWithTitle[] {
  const shownIds = new Set(shown.map(({ person }) => person.id));
  const added = latest.filter(({ person }) => !shownIds.has(person.id));

  return [...added, ...shown];
}
