import type { FollowedPersonTitle } from '$lib/requests/models/FollowedPersonTitle.ts';
import type { PersonSummary } from '$lib/requests/models/PersonSummary.ts';
import type { AnticipatedRecommendedEntry } from '../useAnticipatedRecommendedList.ts';

export type ComingSoonEntry = AnticipatedRecommendedEntry & {
  followedPeople?: PersonSummary[];
};

export function putFollowedFirst(
  followed: ReadonlyArray<FollowedPersonTitle>,
  recommended: ReadonlyArray<AnticipatedRecommendedEntry>,
): ComingSoonEntry[] {
  const followedKeys = new Set(followed.map(({ key }) => key));

  return [
    ...followed.map(({ media, people }) => ({
      ...media,
      followedPeople: people,
    })),
    ...recommended.filter(({ key }) => !followedKeys.has(key)),
  ];
}
