import { episodeNumberLabel } from '$lib/utils/intl/episodeNumberLabel.ts';

type ToStreakMediaLabelParams = {
  title: string;
  episode?: { season: number; number: number };
};

export function toStreakMediaLabel({
  title,
  episode,
}: ToStreakMediaLabelParams): string {
  if (!episode) return title;

  return `${title} · ${episodeNumberLabel({
    seasonNumber: episode.season,
    episodeNumber: episode.number,
  })}`;
}
