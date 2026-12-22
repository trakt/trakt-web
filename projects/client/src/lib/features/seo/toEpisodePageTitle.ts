type ToEpisodePageTitleParams = {
  showTitle: string;
  episodeTitle: string;
  season: number;
  number: number;
};

export function toEpisodePageTitle({
  showTitle,
  episodeTitle,
  season,
  number,
}: ToEpisodePageTitleParams): string {
  return `${showTitle} ${season}x${String(number).padStart(2, '0')}: ${episodeTitle}`;
}
