import type { EpisodeEntry } from '$lib/requests/models/EpisodeEntry.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import type { EpisodeDrawerLink } from './EpisodeDrawerLink.ts';

export type EpisodeDetailsStillProps = {
  show: ShowEntry | undefined;
  entry: EpisodeEntry | Nil;
  episode: number;
  hasEpisodeNavigation: boolean;
  // Glance mode: the kicker links out to the full episode page.
  previousLink?: EpisodeDrawerLink;
  nextLink?: EpisodeDrawerLink;
  onSwipe: (direction: 'left' | 'right') => void;
  onHistoryOpen: () => void;
};
