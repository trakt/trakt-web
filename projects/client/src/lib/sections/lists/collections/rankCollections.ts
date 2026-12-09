import type { CollectionMatch } from './CollectionMatch.ts';
import type { CollectionSource } from './CollectionSource.ts';

type Tally = {
  list: CollectionMatch['list'];
  titles: string[];
};

function tallyBySource(sources: ReadonlyArray<CollectionSource>) {
  const tallies = new Map<number, Tally>();

  sources.forEach(({ title, lists }) => {
    lists.forEach((list) => {
      const tally = tallies.get(list.id) ?? { list, titles: [] };
      tally.titles.push(title.title);
      tallies.set(list.id, tally);
    });
  });

  return [...tallies.values()];
}

const MAX_COLLECTION_SIZE = 60;

const isCollection = ({ list }: Tally) => list.count <= MAX_COLLECTION_SIZE;

const byRelevance = (left: Tally, right: Tally) =>
  right.titles.length - left.titles.length ||
  left.list.count - right.list.count ||
  right.list.likeCount - left.list.likeCount;

export function rankCollections(
  sources: ReadonlyArray<CollectionSource>,
  limit: number,
): ReadonlyArray<CollectionMatch> {
  return tallyBySource(sources)
    .filter(isCollection)
    .sort(byRelevance)
    .slice(0, limit);
}
