import type {
  YirCommunity,
  YirCompany,
  YirCountriesGroup,
  YirDetail,
  YirGenresGroup,
  YirMostWatchedItem,
  YirStatsCategory,
  YirTopRatedItem,
  YirTrendItem,
  YirWatchedItem,
} from '$lib/requests/models/YirDetail.ts';
import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';
import type { YirPersonaResult } from '$lib/requests/models/YirPersonaResult.ts';
import { deriveYirActivity } from './deriveYirActivity.ts';
import { deriveYirHotTakes } from './deriveYirHotTakes.ts';
import type { YirHotTakes } from './YirHotTakes.ts';

type MediaType = 'shows' | 'movies';

export type YirSceneSpec =
  | { kind: 'persona'; id: string; result: YirPersonaResult }
  | { kind: 'play'; id: string; moment: 'first' | 'last'; item: YirWatchedItem }
  | { kind: 'stats'; id: string; type: MediaType; stats: YirStatsCategory }
  | { kind: 'top'; id: string; type: MediaType; items: YirMostWatchedItem[] }
  | { kind: 'companies'; id: string; type: MediaType; companies: YirCompany[] }
  | { kind: 'genres'; id: string; type: MediaType; group: YirGenresGroup }
  | { kind: 'rated'; id: string; type: MediaType; items: YirTopRatedItem[] }
  | { kind: 'countries'; id: string; type: MediaType; group: YirCountriesGroup }
  | { kind: 'trends'; id: string; type: MediaType; items: YirTrendItem[] }
  | { kind: 'hot-takes'; id: string; takes: YirHotTakes }
  | {
      kind: 'activity';
      id: string;
      activity: ReturnType<typeof deriveYirActivity>;
    }
  | { kind: 'credits'; id: string }
  | { kind: 'community'; id: string; community: YirCommunity }
  | {
      kind: 'thanks';
      id: string;
      shows: MediaEntry[];
      movies: MediaEntry[];
    };

function mediaScenes(
  detail: YirDetail,
  type: MediaType,
): ReadonlyArray<YirSceneSpec> {
  const stats = detail.stats[type];
  if (stats.playCounts.total === 0) return [];

  const companies = type === 'shows' ? detail.networks : detail.studios;
  const trends = detail.trends?.[type] ?? [];

  return [
    { kind: 'stats', id: `section-${type}-stats`, type, stats },
    ...(detail.mostWatched[type].length > 0
      ? [
          {
            kind: 'top' as const,
            id: `section-${type}-most-watched`,
            type,
            items: detail.mostWatched[type].slice(0, 10),
          },
        ]
      : []),
    ...(companies.length > 0
      ? [
          {
            kind: 'companies' as const,
            id: `section-${type}-companies`,
            type,
            companies,
          },
        ]
      : []),
    ...(detail.genres[type].itemCount > 0
      ? [
          {
            kind: 'genres' as const,
            id: `section-${type}-genres`,
            type,
            group: detail.genres[type],
          },
        ]
      : []),
    ...(detail.topRated[type].length > 0
      ? [
          {
            kind: 'rated' as const,
            id: `section-${type}-rated`,
            type,
            items: detail.topRated[type],
          },
        ]
      : []),
    ...(detail.countries[type].countryCount > 0
      ? [
          {
            kind: 'countries' as const,
            id: `section-${type}-countries`,
            type,
            group: detail.countries[type],
          },
        ]
      : []),
    ...(trends.length > 0
      ? [
          {
            kind: 'trends' as const,
            id: `section-${type}-trends`,
            type,
            items: trends,
          },
        ]
      : []),
  ];
}

type BuildYirScenesParams = {
  detail: YirDetail | null;
  result?: YirPersonaResult | null;
  isMe?: boolean;
};

export function buildYirScenes({
  detail,
  result,
  isMe = true,
}: BuildYirScenesParams): ReadonlyArray<YirSceneSpec> {
  if (!detail) return [];

  const thanks = detail.thanks;
  const takes = deriveYirHotTakes(detail.topRated);
  const activity = deriveYirActivity(detail.stats.all);

  return [
    ...(result
      ? [{ kind: 'persona' as const, id: 'section-persona', result }]
      : []),
    ...(detail.firstWatched
      ? [
          {
            kind: 'play' as const,
            id: 'section-first-play',
            moment: 'first' as const,
            item: detail.firstWatched,
          },
        ]
      : []),
    ...mediaScenes(detail, 'shows'),
    ...mediaScenes(detail, 'movies'),
    ...(takes
      ? [{ kind: 'hot-takes' as const, id: 'section-hot-takes', takes }]
      : []),
    ...(activity.length > 0
      ? [{ kind: 'activity' as const, id: 'section-activity', activity }]
      : []),
    { kind: 'credits', id: 'section-people' },
    ...(detail.lastWatched
      ? [
          {
            kind: 'play' as const,
            id: 'section-last-play',
            moment: 'last' as const,
            item: detail.lastWatched,
          },
        ]
      : []),
    ...(detail.community
      ? [
          {
            kind: 'community' as const,
            id: 'section-community',
            community: detail.community,
          },
        ]
      : []),
    ...(isMe && thanks && (thanks.shows.length > 0 || thanks.movies.length > 0)
      ? [
          {
            kind: 'thanks' as const,
            id: 'section-thanks',
            shows: thanks.shows,
            movies: thanks.movies,
          },
        ]
      : []),
  ];
}
