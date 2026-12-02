import type { ListItem } from '$lib/requests/models/ListItem.ts';
import { episodeNumberLabel } from '$lib/utils/intl/episodeNumberLabel.ts';
import { seasonLabel } from '$lib/utils/intl/seasonLabel.ts';

export function toListedItemTitle(listedItem: ListItem): string {
  switch (listedItem.type) {
    case 'movie':
    case 'show':
      return listedItem.entry.title;
    case 'season':
      return `${listedItem.entry.show.title} ${seasonLabel(
        listedItem.entry.season.number,
      )}`;
    case 'episode':
      return `${listedItem.entry.show.title} ${episodeNumberLabel({
        seasonNumber: listedItem.entry.episode.season,
        episodeNumber: listedItem.entry.episode.number,
      })}`;
  }
}
