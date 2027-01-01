import type { MediaStatus } from '$lib/requests/models/MediaStatus.ts';
import type { Season } from '$lib/requests/models/Season.ts';
import { MAX_DATE } from '$lib/utils/constants.ts';

export type RecapEnding =
  | { kind: 'ready'; season: number }
  | { kind: 'dated'; season: number; date: Date }
  | { kind: 'undated' }
  | { kind: 'finished' };

const FINISHED: ReadonlyArray<MediaStatus> = ['ended', 'canceled'];

type ToRecapEndingProps = {
  status: MediaStatus;
  seasons: ReadonlyArray<Pick<Season, 'number' | 'airDate' | 'episodes'>>;
  season: number;
  now: Date;
};

/** What the viewer can do after the recap of a season. */
export function toRecapEnding({
  status,
  seasons,
  season,
  now,
}: ToRecapEndingProps): RecapEnding {
  const next = seasons.find(({ number }) => number === season + 1);

  if (next && next.episodes.aired > 0) {
    return { kind: 'ready', season: next.number };
  }

  if (next && next.airDate > now && next.airDate < new Date(MAX_DATE)) {
    return { kind: 'dated', season: next.number, date: next.airDate };
  }

  return { kind: FINISHED.includes(status) ? 'finished' : 'undated' };
}
