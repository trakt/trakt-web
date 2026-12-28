import type { FollowedPerson } from '$lib/requests/models/FollowedPerson.ts';
import type { FollowedPersonTitle } from '$lib/requests/models/FollowedPersonTitle.ts';

export type FollowedPersonWithTitle = FollowedPerson & {
  nextTitle?: FollowedPersonTitle;
};

export function sortByNextTitle(
  people: ReadonlyArray<FollowedPerson>,
  nextTitles: ReadonlyMap<number, FollowedPersonTitle>,
): FollowedPersonWithTitle[] {
  const toReleaseTime = ({ nextTitle }: FollowedPersonWithTitle) =>
    nextTitle?.media.airDate.getTime() ?? Infinity;

  return people
    .map((followed) => ({
      ...followed,
      nextTitle: nextTitles.get(followed.person.id),
    }))
    .toSorted((a, b) => {
      const [first, second] = [toReleaseTime(a), toReleaseTime(b)];
      return first === second ? 0 : first - second;
    });
}
