import type { ExploreListsOption } from './ExploreListsOption.ts';

type PickExploreListsOptionProps = {
  chosen: ExploreListsOption | null;
  hasMatches: boolean;
};

export function pickExploreListsOption({
  chosen,
  hasMatches,
}: PickExploreListsOptionProps): ExploreListsOption {
  if (chosen && (chosen !== 'for-you' || hasMatches)) return chosen;

  return hasMatches ? 'for-you' : 'popular';
}
