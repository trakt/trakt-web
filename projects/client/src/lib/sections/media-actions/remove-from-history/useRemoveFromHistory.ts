import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { defineMutation } from '$lib/features/query/defineMutation.ts';
import { useMutation } from '$lib/features/query/useMutation.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { episodeActivityHistoryRequest } from '$lib/requests/queries/users/episodeActivityHistoryQuery.ts';
import { movieActivityHistoryRequest } from '$lib/requests/queries/users/movieActivityHistoryQuery.ts';
import { removeRatingRequest } from '$lib/requests/sync/removeRatingRequest.ts';
import { removeWatchedRequest } from '$lib/requests/sync/removeWatchedRequest.ts';
import { toRemoveRatingsPayload } from '$lib/requests/sync/toRemoveRatingsPayload.ts';
import { resolve } from '$lib/utils/store/resolve.ts';

type OrphanedRatings = ReadonlyArray<number>;

type RemovalTarget = {
  id: number;
  traktId: number;
};

type RemovalTargets = { targets?: ReadonlyArray<RemovalTarget> };

export type UseRemoveFromHistoryProps =
  | ({ type: 'movie'; id: number; movie: { id: number } } & RemovalTargets)
  | ({
      type: 'episode';
      id: number;
      episode: { id: number };
      show: { id: number };
    } & RemovalTargets);

export function useRemoveFromHistory(props: UseRemoveFromHistoryProps) {
  const { id, type } = props;
  // Trakt id of the media itself; `id` above is the history entry (play) id.
  const traktId = props.type === 'movie' ? props.movie.id : props.episode.id;
  const targets = props.targets ?? [{ id, traktId }];

  const { ratings } = useUser();
  const { track } = useTrack(AnalyticsEvent.RemoveFromHistory);

  const fetchPlays = async ({
    mediaId,
    limit,
  }: {
    mediaId: number;
    limit: number;
  }): Promise<number | undefined> => {
    const params = { slug: 'me', id: mediaId, limit };
    const response =
      type === 'movie'
        ? await movieActivityHistoryRequest(params)
        : await episodeActivityHistoryRequest(params);

    return response.status === 200 ? response.body.length : undefined;
  };

  const removesLastPlay = async ([mediaId, removed]: [number, number]) => {
    const plays = await fetchPlays({ mediaId, limit: removed + 1 }).catch(
      () => undefined,
    );

    return plays != null && plays <= removed ? mediaId : undefined;
  };

  const getOrphanedRatings = async (): Promise<OrphanedRatings> => {
    const removedPlays = Map.groupBy(targets, (target) => target.traktId);
    const [lastPlays, currentRatings] = await Promise.all([
      Promise.all(
        [...removedPlays].map(([mediaId, removed]) =>
          removesLastPlay([mediaId, removed.length]),
        ),
      ),
      resolve(ratings),
    ]);

    if (!currentRatings) return [];

    const rated =
      type === 'movie' ? currentRatings.movies : currentRatings.episodes;

    return lastPlays.filter(
      (mediaId): mediaId is number =>
        mediaId != null && rated.get(mediaId)?.rating != null,
    );
  };

  const historyInvalidations = (orphaned: OrphanedRatings) =>
    orphaned.length === 0
      ? [InvalidateAction.MarkAsWatched(type)]
      : [InvalidateAction.Rated(type), InvalidateAction.MarkAsWatched(type)];

  const removal = useMutation(
    defineMutation({
      key: 'history:remove',
      request: async (): Promise<OrphanedRatings> => {
        const orphaned = await getOrphanedRatings();

        await removeWatchedRequest({
          body: { ids: targets.map((target) => target.id) },
        });

        if (orphaned.length > 0) {
          await removeRatingRequest({
            body: toRemoveRatingsPayload(type, orphaned),
          });
        }

        return orphaned;
      },
      invalidations: ({ data }) => historyInvalidations(data),
    }),
  );

  const removeFromHistory = async () => {
    track();

    await removal.mutate();
  };

  return {
    isRemoving: removal.isPending,
    removeFromHistory,
  };
}
