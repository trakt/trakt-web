import type { CollectionMatch } from './CollectionMatch.ts';

export type CollectionsForYouResult = {
  matches: ReadonlyArray<CollectionMatch>;
  isSettled: boolean;
};
