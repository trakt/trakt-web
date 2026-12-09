import type { HistoryEntry } from '../stores/models/HistoryEntry.ts';
import type { CollectionTitle } from './CollectionTitle.ts';

function toCollectionTitle(entry: HistoryEntry): CollectionTitle {
  if (entry.type === 'movie') {
    const { slug, title } = entry.movie;
    return { key: `movie-${slug}`, type: 'movie', slug, title };
  }

  const { slug, title } = entry.show;
  return { key: `show-${slug}`, type: 'show', slug, title };
}

export function pickRecentTitles(
  entries: ReadonlyArray<HistoryEntry>,
  limit: number,
): ReadonlyArray<CollectionTitle> {
  const distinct = new Map(
    entries.map(toCollectionTitle).map((title) => [title.key, title]),
  );

  return [...distinct.values()].slice(0, limit);
}
