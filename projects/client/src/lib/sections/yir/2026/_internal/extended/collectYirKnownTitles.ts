import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';
import type { YirDetail } from '$lib/requests/models/YirDetail.ts';
import { yirTitleKey } from './yirTitleKey.ts';

const asEntries = (items: ReadonlyArray<{ entry: MediaEntry }>) =>
  items.map(({ entry }) => entry);

/** Every title the payload already carries in full, keyed by `yirTitleKey`. */
export function collectYirKnownTitles(
  detail: YirDetail,
): Map<string, MediaEntry> {
  const entries = [
    ...asEntries(detail.mostWatched.shows),
    ...asEntries(detail.mostWatched.movies),
    ...asEntries(detail.topRated.shows),
    ...asEntries(detail.topRated.movies),
    ...asEntries(detail.trends?.shows ?? []),
    ...asEntries(detail.trends?.movies ?? []),
    ...asEntries(
      [detail.firstWatched, detail.lastWatched].flatMap((item) =>
        item ? [item] : [],
      ),
    ),
  ];

  return new Map(
    entries.map((entry) => [
      yirTitleKey({ type: entry.type, id: entry.id }),
      entry,
    ]),
  );
}
