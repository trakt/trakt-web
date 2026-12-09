import type { ExploreListsOption } from './ExploreListsOption.ts';

const OPTIONS: ReadonlyArray<ExploreListsOption> = [
  'for-you',
  'official',
  'trending',
  'popular',
];

export function parseExploreListsOption(
  value: string | Nil,
): ExploreListsOption | null {
  return OPTIONS.find((option) => option === value) ?? null;
}
