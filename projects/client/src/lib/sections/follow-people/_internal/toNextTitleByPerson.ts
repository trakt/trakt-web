import type { FollowedPersonTitle } from '$lib/requests/models/FollowedPersonTitle.ts';

export function toNextTitleByPerson(
  titles: ReadonlyArray<FollowedPersonTitle>,
): ReadonlyMap<number, FollowedPersonTitle> {
  return new Map(
    titles
      .toReversed()
      .flatMap((title) => title.people.map(({ id }) => [id, title] as const)),
  );
}
