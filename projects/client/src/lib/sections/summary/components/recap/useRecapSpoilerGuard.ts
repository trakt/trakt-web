import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { useMediaSpoiler } from '$lib/features/spoilers/useMediaSpoiler.ts';
import type { Season } from '$lib/requests/models/Season.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import { toSeasonWatchStates } from '$lib/utils/media/toSeasonWatchStates.ts';
import { distinctUntilChanged, map } from 'rxjs';

type RecapSpoilerGuardProps = {
  show: Pick<ShowEntry, 'id'>;
  season: Season;
};

export function useRecapSpoilerGuard({ show, season }: RecapSpoilerGuardProps) {
  const { history } = useUser();
  const { isSpoilerHidden } = useMediaSpoiler({
    type: 'season',
    media: season,
    show,
  });

  const watched = history.pipe(
    map(
      ($history) =>
        toSeasonWatchStates({
          seasons: [season],
          watchedShow: $history?.shows.get(show.id),
        }).at(0)?.watchedEpisodeIds.size ?? 0,
    ),
    distinctUntilChanged(),
  );

  return { isSpoilerHidden, watched };
}
