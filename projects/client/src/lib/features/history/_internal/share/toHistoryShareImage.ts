import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';
import { PLACEHOLDERS } from '$lib/utils/assets.ts';

type HistoryShareImage = {
  url: string;
  kind: 'backdrop' | 'still' | 'poster';
};

function isGoodImage(url: string | Nil): url is string {
  return Boolean(url) && !PLACEHOLDERS.includes(url as string);
}

export function toHistoryShareImage(
  entry: HistoryEntry,
): HistoryShareImage | null {
  const poster =
    entry.type === 'movie'
      ? entry.movie.poster.url.medium
      : entry.show.poster.url.medium;
  if (isGoodImage(poster)) return { url: poster, kind: 'poster' };

  const wide =
    entry.type === 'movie'
      ? { url: entry.movie.cover.url.medium, kind: 'backdrop' as const }
      : { url: entry.episode.cover.url, kind: 'still' as const };
  if (isGoodImage(wide.url)) return { url: wide.url, kind: wide.kind };

  return null;
}
