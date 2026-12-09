import type { EpisodeEntry } from '$lib/requests/models/EpisodeEntry.ts';
import type { MediaCrew } from '$lib/requests/models/MediaCrew.ts';
import type { Season } from '$lib/requests/models/Season.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import type { MediaSocialQueryTarget } from '$lib/requests/queries/media/mediaSocialQuery.ts';

export type EpisodeDetailsHeaderProps = {
  slug: string;
  show?: ShowEntry;
  seasons?: Season[];
  hasEpisodeNavigation?: boolean;
  season: number;
  episode: number;
  entry: EpisodeEntry | Nil;
  crew: MediaCrew;
  isCrewLoading: boolean;
  socialTarget: MediaSocialQueryTarget;
  socialTitle: string;
  onRatingsOpen: () => void;
  onSocialOpen: () => void;
  onHistoryOpen: () => void;
};
