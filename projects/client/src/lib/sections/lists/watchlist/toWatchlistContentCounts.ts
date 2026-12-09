import type { ContentCounts } from '$lib/sections/navbar/models/ContentCounts.ts';

type WatchlistSizes = {
  media: number | undefined;
  show: number | undefined;
  movie: number | undefined;
};

/*
  The minimal watchlist request answers a failure with an empty list, so an
  all-zero answer cannot be told from a failed one and is left unknown.
*/
export function toWatchlistContentCounts({
  media,
  show,
  movie,
}: WatchlistSizes): ContentCounts {
  if (!media) return {};

  return {
    media,
    ...(show != null && { show }),
    ...(movie != null && { movie }),
  };
}
