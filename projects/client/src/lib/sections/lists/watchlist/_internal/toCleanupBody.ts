import type { WatchlistRequest } from '@trakt/api';
import type { CleanupTarget } from './CleanupTarget.ts';

type CleanupBodyParams = {
  targets: CleanupTarget[];
  includeNotes: boolean;
};

function toItems({ targets, includeNotes }: CleanupBodyParams) {
  return targets.map(({ id, notes }) => ({
    ids: { trakt: id },
    ...(includeNotes && notes ? { notes } : {}),
  }));
}

export function toCleanupBody({
  targets,
  includeNotes,
}: CleanupBodyParams): WatchlistRequest {
  const movies = toItems({
    targets: targets.filter(({ type }) => type === 'movie'),
    includeNotes,
  });
  const shows = toItems({
    targets: targets.filter(({ type }) => type === 'show'),
    includeNotes,
  });

  return {
    ...(movies.length > 0 ? { movies } : {}),
    ...(shows.length > 0 ? { shows } : {}),
  };
}
