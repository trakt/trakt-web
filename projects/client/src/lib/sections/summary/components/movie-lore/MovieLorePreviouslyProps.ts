import type { MovieEntry } from '$lib/requests/models/MovieEntry.ts';
import type { MovieLore } from '$lib/requests/models/MovieLore.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import type { LoreTitleState } from './LoreTitleState.ts';

export type MovieLorePreviouslyProps = {
  previously: MovieLore['previously'];
  previouslyShows: MovieLore['previouslyShows'];
  media: Pick<MovieEntry | ShowEntry, 'id' | 'title' | 'type'>;
  titleState: LoreTitleState;
  onReveal: () => void;
};
