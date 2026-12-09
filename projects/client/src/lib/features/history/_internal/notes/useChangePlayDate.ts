import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';
import { defineMutation } from '$lib/features/query/defineMutation.ts';
import { useMutation } from '$lib/features/query/useMutation.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import type { HistoryNote } from '$lib/requests/models/HistoryNote.ts';
import { deleteHistoryNoteRequest } from '$lib/requests/queries/users/deleteHistoryNoteRequest.ts';
import { episodeActivityHistoryRequest } from '$lib/requests/queries/users/episodeActivityHistoryQuery.ts';
import { movieActivityHistoryRequest } from '$lib/requests/queries/users/movieActivityHistoryQuery.ts';
import { postHistoryNoteRequest } from '$lib/requests/queries/users/postHistoryNoteRequest.ts';
import { markAsWatchedRequest } from '$lib/requests/sync/markAsWatchedRequest.ts';
import { removeWatchedRequest } from '$lib/requests/sync/removeWatchedRequest.ts';
import { toMarkAsWatchedPayload } from '$lib/sections/media-actions/mark-as-watched/toMarkAsWatchedPayload.ts';
import { time } from '$lib/utils/timing/time.ts';
import { changePlayDate } from '../changePlayDate.ts';
import { pickPlayAtTime } from '../pickPlayAtTime.ts';
import type { HistoryChangeDateEntry } from './historyChangeDateStore.ts';

type ChangePlayDateVariables = {
  entry: HistoryChangeDateEntry;
  watchedAt: Date;
  note: HistoryNote | Nil;
};

const SEARCH_WINDOW = time.minutes(2);

const toMediaId = (entry: ChangePlayDateVariables['entry']) =>
  entry.type === 'movie' ? entry.movie.id : entry.episode.id;

const toMarkTarget = (entry: ChangePlayDateVariables['entry']) =>
  entry.type === 'movie'
    ? ({ type: 'movie', media: entry.movie } as const)
    : ({ type: 'episode', media: entry.episode, show: entry.show } as const);

async function listPlays({
  entry,
  watchedAt,
}: Pick<ChangePlayDateVariables, 'entry' | 'watchedAt'>) {
  const params = {
    slug: 'me',
    id: toMediaId(entry),
    startDate: new Date(watchedAt.getTime() - SEARCH_WINDOW),
    endDate: new Date(watchedAt.getTime() + SEARCH_WINDOW),
    limit: 20,
  };

  const response =
    entry.type === 'movie'
      ? await movieActivityHistoryRequest(params)
      : await episodeActivityHistoryRequest(params);

  if (response.status !== 200) return [];

  return response.body.map((play) => ({
    id: play.id,
    watchedAt: new Date(play.watched_at),
  }));
}

export function useChangePlayDate() {
  const { track } = useTrack(AnalyticsEvent.HistoryPlayDateChange);

  const mutation = useMutation(
    defineMutation({
      key: 'history:change-date',
      request: ({ entry, watchedAt, note }: ChangePlayDateVariables) =>
        changePlayDate({
          historyId: entry.id,
          watchedAt,
          note,
          deps: {
            addPlay: (date) =>
              markAsWatchedRequest({
                body: toMarkAsWatchedPayload(toMarkTarget(entry), date),
              }),
            removePlay: (historyId) =>
              removeWatchedRequest({ body: { ids: [historyId] } }),
            findPlayId: async (date) =>
              pickPlayAtTime({
                plays: await listPlays({ entry, watchedAt: date }),
                target: date,
                excludeId: entry.id,
              }),
            moveNote: async ({ note: previous, historyId }) => {
              const result = await postHistoryNoteRequest({
                historyId,
                notes: previous.notes,
              });
              if (result !== 'saved') return false;

              await deleteHistoryNoteRequest({ id: previous.id });
              return true;
            },
          },
        }),
      invalidations: ({ data, variables }) =>
        data === 'failed'
          ? []
          : [
              InvalidateAction.MarkAsWatched(variables.entry.type),
              InvalidateAction.Note.History,
            ],
    }),
  );

  const change = async (variables: ChangePlayDateVariables) => {
    const result = await mutation
      .mutate(variables)
      .catch((): 'failed' => 'failed');

    if (result !== 'failed') track();

    return result;
  };

  return { change, isChanging: mutation.isPending };
}
