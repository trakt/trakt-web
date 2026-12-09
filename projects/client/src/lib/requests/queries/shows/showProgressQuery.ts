import { defineQuery } from '$lib/features/query/defineQuery.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import {
  type EpisodeProgressEntry,
  EpisodeProgressEntrySchema,
} from '$lib/requests/models/EpisodeProgressEntry.ts';
import {
  type EpisodeType,
  EpisodeUnknownType,
} from '$lib/requests/models/EpisodeType.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { MAX_DATE } from '$lib/utils/constants.ts';
import { time } from '$lib/utils/timing/time.ts';
import { toMediaImageUrl } from '$lib/utils/url/toMediaImageUrl.ts';
import type { ShowProgressResponse } from '@trakt/api';
import { mayHaveImage } from '../../_internal/mayHaveImage.ts';
import { mapToPostCredits } from '../../_internal/mapToPostCredits.ts';

const showProgressRequest = ({ fetch, slug }: { slug: string } & ApiParams) =>
  api({ fetch }).shows.progress.watched({
    query: {
      count_specials: false,
      specials: false,
      hidden: false,
      extended: 'full',
      include_stats: true,
    },
    params: {
      id: slug,
    },
  });

function mapShowProgressResponse(
  item: ShowProgressResponse,
): EpisodeProgressEntry {
  const episode = item.next_episode;
  const hasScreenshot = mayHaveImage(
    episode?.images,
    episode?.images?.screenshot,
  );

  const airDate = new Date(episode?.first_aired ?? MAX_DATE);
  const releaseDate = new Date(episode?.released ?? MAX_DATE);
  const effectiveReleaseDate = new Date(
    Math.min(airDate.getTime(), releaseDate.getTime()),
  );

  const key = `episode-${episode?.ids.trakt ?? crypto.randomUUID()}`;

  return {
    id: episode?.ids.trakt ?? -1,
    key,
    title: episode?.title ?? '',
    season: episode?.season ?? -1,
    number: episode?.number ?? -1,
    runtime: episode?.runtime ?? NaN,
    cover: {
      url:
        episode && hasScreenshot
          ? toMediaImageUrl({
              type: 'episodes',
              id: episode.ids.trakt,
              slot: 'screenshot',
              size: 'medium',
            })
          : undefined,
    },
    airDate,
    releaseDate,
    effectiveReleaseDate,
    total: item.aired,
    completed: item.completed,
    remaining: item.aired - item.completed,
    minutesLeft: item.stats?.minutes_left ?? 0,
    // FIXME: `item.last_episode` is the user's furthest watched episode, not the show's
    //  latest aired episode, so comparing next vs last directly was effectively always true.
    //  As a proxy, treat the next episode as the latest aired when remaining (aired -
    //  completed) is 1 or less. Replace once the API surfaces an absolute "latest aired
    //  episode" reference.
    isLatestAired: item.aired - item.completed <= 1,
    lastEpisode: item.last_episode
      ? {
          season: item.last_episode.season ?? -1,
          number: item.last_episode.number ?? -1,
          title: item.last_episode.title ?? '',
          overview: item.last_episode.overview ?? '',
        }
      : null,
    type: (episode?.episode_type as EpisodeType) ?? EpisodeUnknownType.unknown,
    genres: [],
    overview: episode?.overview ?? '',
    year: airDate.getFullYear(),
    postCredits: mapToPostCredits(episode),
  };
}

export const showProgressQuery = defineQuery({
  key: 'showProgress',
  invalidations: [
    InvalidateAction.MarkAsWatched('show'),
    InvalidateAction.MarkAsWatched('episode'),
    InvalidateAction.Rewatching('show'),
  ],
  dependencies: (params) => [params.slug],
  request: showProgressRequest,
  mapper: (response) => mapShowProgressResponse(response.body),
  schema: EpisodeProgressEntrySchema,
  ttl: time.hours(3),
});
