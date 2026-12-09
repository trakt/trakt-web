import type {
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
import type { YirEditorial } from '../editorial/YirEditorial.ts';
import { YIR_EDITORIAL_2026 } from '../editorial/yirEditorial2026.ts';
import { deriveYirHotTakes } from '../extended/deriveYirHotTakes.ts';
import {
  pickYirGuessOptions,
  type YirGuessOptions,
} from '../extended/pickYirGuessOptions.ts';
import type { YirAward } from '../extended/YirAward.ts';
import type { YirCrewComparison } from '../extended/YirCrewComparison.ts';
import type { YirEra } from '../extended/YirEra.ts';
import type { YirHotTakes } from '../extended/YirHotTakes.ts';
import type { YirVsVips } from '../extended/YirVsVips.ts';
import { YIR_AWARDS_2026 } from '../extended/yirAwards2026.ts';
import { reelTopTitle } from '../reel/reelTopTitle.ts';

type MediaType = 'shows' | 'movies';

/**
 * What the Extended Cut knows beyond the payload: the owner-only scenes
 * (from their own history and progress), the shows coming back, and whether
 * a persona card exists to close on. Each one only joins the running order
 * when it has something to show, so scene numbers never skip.
 */
export type YirSceneExtras = Readonly<{
  year: number;
  hasMilestones: boolean;
  hasFastestFinish: boolean;
  hasUnfinished: boolean;
  hasComingBack: boolean;
  hasCard: boolean;
  era: YirEra | null;
  vsVips: YirVsVips | null;
  crew: YirCrewComparison | null;
}>;

export type YirSceneSpec =
  | { kind: 'play'; id: string; moment: 'first' | 'last'; item: YirWatchedItem }
  | { kind: 'stats'; id: string; type: MediaType; stats: YirStatsCategory }
  | { kind: 'top'; id: string; type: MediaType; items: YirMostWatchedItem[] }
  | { kind: 'companies'; id: string; type: MediaType; companies: YirCompany[] }
  | { kind: 'genres'; id: string; type: MediaType; group: YirGenresGroup }
  | { kind: 'rated'; id: string; type: MediaType; items: YirTopRatedItem[] }
  | { kind: 'countries'; id: string; type: MediaType; group: YirCountriesGroup }
  | { kind: 'trends'; id: string; type: MediaType; items: YirTrendItem[] }
  | { kind: 'credits'; id: string }
  | {
      kind: 'thanks';
      id: string;
      shows: MediaEntry[];
      movies: MediaEntry[];
    }
  | { kind: 'milestones'; id: string }
  | { kind: 'guess'; id: string; guess: YirGuessOptions }
  | { kind: 'finish-lines'; id: string }
  | { kind: 'era'; id: string; era: YirEra }
  | { kind: 'hot-takes'; id: string; takes: YirHotTakes }
  | { kind: 'chapter'; id: string }
  | { kind: 'awards'; id: string; awards: ReadonlyArray<YirAward> }
  | { kind: 'poster-trends'; id: string; editorial: YirEditorial }
  | { kind: 'busiest'; id: string; editorial: YirEditorial }
  | { kind: 'coming-back'; id: string }
  | { kind: 'vs-vips'; id: string; vsVips: YirVsVips }
  | { kind: 'vs-crew'; id: string; crew: YirCrewComparison }
  | { kind: 'one-card'; id: string };

const NO_EXTRAS: YirSceneExtras = {
  year: 0,
  hasMilestones: false,
  hasFastestFinish: false,
  hasUnfinished: false,
  hasComingBack: false,
  hasCard: false,
  era: null,
  vsVips: null,
  crew: null,
};

function when<T>(condition: boolean, scene: () => T): ReadonlyArray<T> {
  return condition ? [scene()] : [];
}

function tasteScenes({
  detail,
  era,
}: {
  detail: YirDetail;
  era: YirEra | null;
}): ReadonlyArray<YirSceneSpec> {
  const takes = deriveYirHotTakes({ topRated: detail.topRated });
  const hasTakes = takes.hot.length > 0 || takes.coldest !== null;

  return [
    ...(era ? [{ kind: 'era' as const, id: 'section-era', era }] : []),
    ...when(hasTakes, () => ({
      kind: 'hot-takes' as const,
      id: 'section-hot-takes',
      takes,
    })),
  ];
}

/**
 * The scenes that are the same for every viewer, behind a chapter break so
 * the story turns from the profile owner's year to everyone's.
 */
function everyoneScenes(year: number): ReadonlyArray<YirSceneSpec> {
  const scenes: ReadonlyArray<YirSceneSpec> = [
    ...when(year === YIR_AWARDS_2026.year, () => ({
      kind: 'awards' as const,
      id: 'section-awards',
      awards: YIR_AWARDS_2026.awards,
    })),
    ...when(year === YIR_EDITORIAL_2026.year, () => ({
      kind: 'poster-trends' as const,
      id: 'section-poster-trends',
      editorial: YIR_EDITORIAL_2026,
    })),
    ...when(year === YIR_EDITORIAL_2026.year, () => ({
      kind: 'busiest' as const,
      id: 'section-busiest',
      editorial: YIR_EDITORIAL_2026,
    })),
  ];

  return scenes.length > 0
    ? [{ kind: 'chapter', id: 'section-meanwhile' }, ...scenes]
    : [];
}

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

export function buildYirScenes(
  detail: YirDetail | null,
  extras: YirSceneExtras = NO_EXTRAS,
): ReadonlyArray<YirSceneSpec> {
  if (!detail) return [];

  const thanks = detail.thanks;
  const guess = pickYirGuessOptions({
    mostWatched: detail.mostWatched,
    revealedKey: reelTopTitle(detail)?.entry.key ?? null,
  });

  return [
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
    ...when(extras.hasMilestones, () => ({
      kind: 'milestones' as const,
      id: 'section-milestones',
    })),
    ...(guess ? [{ kind: 'guess' as const, id: 'section-guess', guess }] : []),
    ...mediaScenes(detail, 'shows'),
    ...when(extras.hasFastestFinish || extras.hasUnfinished, () => ({
      kind: 'finish-lines' as const,
      id: 'section-finish-lines',
    })),
    ...mediaScenes(detail, 'movies'),
    ...tasteScenes({ detail, era: extras.era }),
    { kind: 'credits', id: 'section-people' },
    ...when(extras.hasComingBack, () => ({
      kind: 'coming-back' as const,
      id: 'section-coming-back',
    })),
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
    ...(extras.vsVips
      ? [
          {
            kind: 'vs-vips' as const,
            id: 'section-vs-vips',
            vsVips: extras.vsVips,
          },
        ]
      : []),
    ...(extras.crew
      ? [
          {
            kind: 'vs-crew' as const,
            id: 'section-vs-crew',
            crew: extras.crew,
          },
        ]
      : []),
    ...everyoneScenes(extras.year),
    ...(thanks && (thanks.shows.length > 0 || thanks.movies.length > 0)
      ? [
          {
            kind: 'thanks' as const,
            id: 'section-thanks',
            shows: thanks.shows,
            movies: thanks.movies,
          },
        ]
      : []),
    ...when(extras.hasCard, () => ({
      kind: 'one-card' as const,
      id: 'section-one-card',
    })),
  ];
}
