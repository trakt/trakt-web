import type { FilterParams } from '$lib/requests/models/FilterParams.ts';
import { activityHistoryRequest } from '$lib/requests/queries/users/activityHistoryQuery.ts';
import { episodeActivityHistoryRequest } from '$lib/requests/queries/users/episodeActivityHistoryQuery.ts';
import { movieActivityHistoryRequest } from '$lib/requests/queries/users/movieActivityHistoryQuery.ts';
import type { RecentlyWatchedType } from './useRecentlyWatchedList.ts';

type FindEarlierHistoryDateParams = {
  before: Date;
  type: RecentlyWatchedType;
  syncId?: number;
} & FilterParams;

function requestLatestPlay(
  type: RecentlyWatchedType,
  params: Parameters<typeof activityHistoryRequest>[0],
) {
  switch (type) {
    case 'movie':
      return movieActivityHistoryRequest(params);
    case 'episode':
    case 'show':
      return episodeActivityHistoryRequest(params);
    default:
      return activityHistoryRequest(params);
  }
}

export async function findEarlierHistoryDate({
  before,
  type,
  filter,
  syncId,
}: FindEarlierHistoryDateParams): Promise<Date | null> {
  const response = await requestLatestPlay(type, {
    slug: 'me',
    endDate: new Date(before.getTime() - 1),
    limit: 1,
    page: 1,
    filter,
    syncId,
  });

  if (response.status !== 200) {
    throw new Error(`History probe failed with status ${response.status}`);
  }

  const watchedAt = response.body.at(0)?.watched_at;
  return watchedAt ? new Date(watchedAt) : null;
}
