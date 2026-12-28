import type { ExtendedMediaType } from '$lib/requests/models/ExtendedMediaType.ts';
import type { VipFlow } from '$lib/features/upsell/models/VipFlow.ts';
import type { VipUpsellSource } from '$lib/features/upsell/models/VipUpsellSource.ts';
import type { VipPlanDuration } from '$lib/requests/models/VipPlanDuration.ts';
import type { MediaType } from '$lib/requests/models/MediaType.ts';
import type { SearchParams } from '$lib/requests/models/SearchParams.ts';
import type { SearchMode } from '$lib/requests/queries/search/models/SearchMode.ts';
import type { PersonalListType } from '$lib/sections/lists/user/models/PersonalListType.ts';
import type { DiscoverMode } from '../../features/filters/models/DiscoverMode.ts';
import type { CrewPositions } from '../../requests/models/CrewPosition.ts';
import { DRAWER_VIEW_PARAM } from '$lib/components/drawer/constants/index.ts';
import { SMART_LIST_TEMPLATES_ANCHOR, SUPPORT_EMAIL } from '../constants.ts';
import { buildParamString } from './buildParamString.ts';

type TypeParams = {
  type: ExtendedMediaType | 'media';
};

type SearchPageParams = {
  mode?: SearchMode;
  query?: string;
};

type WellKnownQueryParams = {
  page?: number;
  watch_window?: number;
  status?: string;
  search?: string;
  display?: MediaType;
  library?: string;
  sort_by?: string;
  sort_how?: string;
  mode?: DiscoverMode;
  section?: string;
};

type MixtapeUrlParams = {
  type?: MediaType;
  picks?: ReadonlyArray<number>;
  skips?: ReadonlyArray<number>;
  kept?: ReadonlyArray<ReadonlyArray<number>>;
  savedTo?: number | null;
  view?: 'results';
  source?: string;
};

const toIdList = (ids?: ReadonlyArray<number>) =>
  ids && ids.length > 0 ? ids.join(',') : undefined;

const toRoundList = (rounds?: ReadonlyArray<ReadonlyArray<number>>) =>
  rounds && rounds.length > 0
    ? rounds.map((round) => round.join(',')).join('~')
    : undefined;

type DiscoverUrlParams = SearchParams & {
  mode?: DiscoverMode;
};

type UrlBuilderParams = TypeParams &
  Omit<WellKnownQueryParams, 'search'> &
  SearchParams;

function encodeRecord(
  params?: Record<string, string | number | boolean>,
): string | undefined {
  if (!params) {
    return undefined;
  }

  return encodeURIComponent(JSON.stringify(params));
}

function sanitizeParams(
  params: Omit<WellKnownQueryParams, 'search'> & SearchParams,
): WellKnownQueryParams {
  return {
    page: params.page,
    watch_window: params.watch_window,
    status: params.status,
    search: encodeRecord(params.search),
    display: params.display,
    sort_by: params.sort_by,
    sort_how: params.sort_how,
    mode: params.mode,
    section: params.section,
  };
}

const discoverDrilldownFactory =
  (category: string) => (params?: DiscoverUrlParams) => {
    const baseUrl = `/discover/${category}`;
    if (!params) {
      return baseUrl;
    }

    return baseUrl + buildParamString(sanitizeParams(params));
  };

const categoryDrilldownFactory =
  (category: string) =>
  ({ type, ...params }: UrlBuilderParams) => {
    const baseUrl = `/${category}/${type}s`;
    return baseUrl + buildParamString(sanitizeParams(params));
  };

const listsDrilldownFactory = (user: string) => (type: PersonalListType) =>
  `/users/${user}/lists/view/${type}`;

const TRENDING_SHAREABLE_IMAGE_PATH = '/api/shareable-image/trending';
const PROFILE_SHAREABLE_IMAGE_PATH = '/api/shareable-image/profile';

const ogSupportFactory = (username?: string): HttpsUrl | MailToUrl => {
  if (username) {
    return 'https://support.trakt.tv';
  }

  const page = globalThis.location?.href ?? 'https://app.trakt.tv';
  const supportSubject = 'Trakt Support Request';
  const encodedBody = encodeURIComponent(
    `Please describe your issue...\n\n---\n\nPage: ${page}`,
  );

  return `mailto:${SUPPORT_EMAIL}?subject=${supportSubject}&body=${encodedBody}`;
};

export const UrlBuilder = {
  history: {
    home: () => '/history',
    sync: (syncId: number) =>
      `/history${buildParamString({ sync_id: syncId })}`,
    category: (params: UrlBuilderParams) => {
      return categoryDrilldownFactory('history')(params);
    },
    all: ({ page }: UrlBuilderParams) => {
      return `/history${buildParamString({ page })}`;
    },
    movie: (slug: string) => `/history/movies/${slug}`,
    show: (slug: string) => `/history/shows/${slug}`,
    episode: (showSlug: string, seasonNumber: number, episodeNumber: number) =>
      `/history/shows/${showSlug}/seasons/${seasonNumber}/episodes/${episodeNumber}`,
  },
  watched: (params: UrlBuilderParams) => {
    return categoryDrilldownFactory('watched')(params);
  },
  trending(params?: DiscoverUrlParams) {
    return discoverDrilldownFactory('trending')(params);
  },
  recommended(params?: DiscoverUrlParams) {
    return discoverDrilldownFactory('recommended')(params);
  },
  anticipated(params?: DiscoverUrlParams) {
    return discoverDrilldownFactory('anticipated')(params);
  },
  popular(params?: DiscoverUrlParams) {
    return discoverDrilldownFactory('popular')(params);
  },
  releases(params?: DiscoverUrlParams) {
    return discoverDrilldownFactory('releases')(params);
  },
  progress: (user: string, params: Record<string, string | number> = {}) =>
    `/users/${user}/progress${buildParamString(sanitizeParams(params))}`,
  startWatching: (user: string, params: Record<string, string | number> = {}) =>
    `/users/${user}/start-watching${buildParamString(sanitizeParams(params))}`,

  landing: (returnTo?: string) =>
    returnTo ? `/?${new URLSearchParams({ return_to: returnTo })}` : '/',
  home: () => '/home',
  today: () => '/today',
  mixtape: (params: MixtapeUrlParams = {}) =>
    `/discover/mixtape${buildParamString({
      type: params.type,
      picks: toIdList(params.picks),
      skips: toIdList(params.skips),
      kept: toRoundList(params.kept),
      to: params.savedTo ?? undefined,
      view: params.view,
      source: params.source,
    })}`,
  comment: (id: number) => `/comments/${id}`,
  welcome: () => '/welcome',
  game: () => '/play/rated-higher',
  shows: () => '/shows',
  discover: (params?: DiscoverUrlParams) => {
    const baseUrl = '/discover';
    if (!params) {
      return baseUrl;
    }

    return baseUrl + buildParamString(sanitizeParams(params));
  },
  media: (type: MediaType, id: string) => {
    switch (type) {
      case 'show':
        return UrlBuilder.show(id);
      case 'movie':
        return UrlBuilder.movie(id);
    }
  },
  search: ({ mode, query }: SearchPageParams = {}) =>
    `/search${buildParamString({ m: mode, q: query })}`,
  calendar: () => '/calendar',
  show: (id: string, params: Record<string, string | number> = {}) =>
    `/shows/${id}${buildParamString(params)}`,
  movies: () => '/movies',
  movie: (id: string, params: Record<string, string | number> = {}) =>
    `/movies/${id}${buildParamString(params)}`,
  people: (id: string, positions?: CrewPositions) =>
    `/people/${id}${buildParamString(positions ?? {})}`,
  season: (id: string, season: number) => `/shows/${id}/seasons/${season}`,
  episode: (id: string, season: number, episode: number) =>
    `/shows/${id}/seasons/${season}/episodes/${episode}`,
  // Opens the show summary page with the episode information drawer pre-opened.
  // Param contract mirrors summaryDrawerNavigation (view/season/episode).
  episodeDrawer: (id: string, season: number, episode: number) =>
    UrlBuilder.show(id, {
      [DRAWER_VIEW_PARAM]: 'episode',
      season,
      episode,
    }),
  // Opens the show summary page with the seasons drawer pre-opened, focused on
  // a specific season. Param contract mirrors summaryDrawerNavigation.
  seasonDrawer: (id: string, season: number) =>
    UrlBuilder.show(id, {
      [DRAWER_VIEW_PARAM]: 'seasons',
      season,
    }),
  credits: {
    movies: (slug: string) => `/people/${slug}/movies`,
    shows: (slug: string) => `/people/${slug}/shows`,
    history: (slug: string) => `/people/${slug}/history`,
  },
  related: {
    movie: (slug: string) => `/movies/${slug}/related`,
    show: (slug: string) => `/shows/${slug}/related`,
    episode: (slug: string, season: number, episode: number) =>
      `/shows/${slug}/seasons/${season}/episodes/${episode}/related`,
  },
  popularLists: {
    movie: (slug: string) => `/movies/${slug}/lists`,
    show: (slug: string) => `/shows/${slug}/lists`,
  },
  social: {
    home: () => '/social',
    friend: (slug: string) => `/social/${slug}`,
    watchWith: (
      params: {
        with?: ReadonlyArray<string>;
        picked?: ReadonlyArray<string>;
        type?: MediaType;
      } = {},
    ) =>
      `/social${buildParamString({
        view: 'watch-with',
        with: params.with?.join(',') || undefined,
        picked: params.picked?.join(',') || undefined,
        type: params.type,
      })}`,
  },
  profile: {
    user: (username: string) => `/profile/${username}`,
    me: () => UrlBuilder.profile.user('me'),
    favorites: (username: string, params: Record<string, string> = {}) =>
      `/profile/${username}/favorites${buildParamString(
        sanitizeParams(params),
      )}`,
    history: (username: string) => `/profile/${username}/history`,
    social: (username: string) => `/profile/${username}/social`,
    progress: (username: string, params: Record<string, string> = {}) =>
      `/profile/${username}/progress${buildParamString(
        sanitizeParams(params),
      )}`,
  },
  users: (id: string) => ({
    lists: (slug: string, params: Record<string, string> = {}) =>
      `/users/${id}/lists/${slug}${buildParamString({
        ...sanitizeParams(params),
      })}`,
    yearToDate: (year: number) => `/users/${id}/year/${year}`,
    allTime: () => `/users/${id}/year/all`,
    monthInReview: (year: number, month: number) =>
      `/users/${id}/mir/${year}/${month}`,
  }),
  library: {
    home: () => '/users/me/library',
    me: (library: string) => `/users/me/library?library=${library}`,
  },
  lists: {
    smart: {
      create: (params: Record<string, string> = {}) =>
        `/lists/smart/create${buildParamString(params)}`,
      edit: (slug: string, params: Record<string, string> = {}) => {
        const search = new URLSearchParams(params).toString();
        return `/lists/smart/edit/${slug}${search ? `?${search}` : ''}`;
      },
      convert: (slug: string) => `/lists/smart/convert/${slug}`,
      all: () => '/lists/smart/view',
      templates: () => `/lists/smart/view#${SMART_LIST_TEMPLATES_ANCHOR}`,
      view: (slug: string) => `/lists/smart/view/${slug}`,
    },
    official: (slug: string, params: Record<string, string | number> = {}) =>
      `/lists/official/${slug}${buildParamString({
        ...sanitizeParams(params),
        type: params.type,
      })}`,
    user: (user: string, params?: UrlBuilderParams) => {
      if (!params) {
        return `/users/${user}/lists`;
      }

      return categoryDrilldownFactory(`users/${user}/lists`)(params);
    },
    watchlist: (user: string, params: Record<string, string | number> = {}) => {
      return `/users/${user}/watchlist${buildParamString(
        sanitizeParams(params),
      )}`;
    },
    castAndCrew: () => '/users/me/cast-and-crew',
    all: (
      user: string,
      type: PersonalListType,
      params: Pick<WellKnownQueryParams, 'sort_by' | 'sort_how'> = {},
    ) =>
      `${listsDrilldownFactory(user)(type)}${buildParamString(
        sanitizeParams(params),
      )}`,
  },
  app: {
    android: () =>
      'https://play.google.com/store/apps/details?id=tv.trakt.trakt',
    ios: () => 'https://apps.apple.com/us/app/trakt/id1514873602',
  },
  developer: {
    home: () => 'https://developer.trakt.tv',
    apps: () => 'https://developer.trakt.tv/apps',
    newApp: () => 'https://developer.trakt.tv/apps/new',
    app: (id: number | string) => `https://developer.trakt.tv/apps/${id}`,
    editApp: (id: number | string) =>
      `https://developer.trakt.tv/apps/${id}/edit`,
  },
  github: {
    web: () => 'https://github.com/trakt/trakt-web',
    reportIssue: () => 'https://github.com/trakt/trakt-web/issues/new',
  },
  socialMedia: {
    reddit: () => 'https://www.reddit.com/r/trakt',
    x: () => 'https://x.com/trakt',
    youtube: () => 'https://www.youtube.com/@trakt-tv',
  },
  vip: (source?: VipUpsellSource, plan?: VipPlanDuration) => {
    const params = new URLSearchParams();
    if (plan) params.set('plan', plan);
    if (source && source !== 'direct') params.set('source', source);

    return params.size > 0 ? `/vip?${params}` : '/vip';
  },
  vipCancel: () => '/vip/cancel',
  terms: () => '/terms',
  privacy: () => '/privacy',
  dataSources: () => '/data-sources',
  about: () => '/about',
  branding: () => '/branding',
  status: () => 'https://status.trakt.tv',
  renewVip: (flow?: Extract<VipFlow, 'switch'>) =>
    flow ? `vip/renew?${new URLSearchParams({ flow })}` : 'vip/renew',
  og: {
    support: (username?: string) => ogSupportFactory(username),
    watchnow: (id: string) => `https://watchnow.trakt.tv/watchnow/${id}`,
    widgets: {
      yir: (slug: string, year: string) =>
        `https://widgets.trakt.tv/users/${slug}/yir.jpg?year=${year}`,
    },
  },
  settings: {
    general: () => '/settings',
    generalDetail: () => '/settings/general',
    account: () => '/settings/account',
    data: () => '/settings/data',
    appsConnected: () => '/settings/apps/connected',
    advanced: () => '/settings/advanced',
    preview: () => '/settings/preview',
    streamingServices: (
      params: { connection?: string; service?: string | null } = {},
    ) => `/settings/streaming-services${buildParamString(params)}`,
    streamingServicesDetail: (id: number | string) =>
      `/settings/streaming-services/${id}`,
    streamingServicesCallback: () => '/callback/streaming',
    sync: () => '/settings/sync',
  },
  external: {
    imdb: {
      person: (imdbId: string) => `https://www.imdb.com/name/${imdbId}`,
      media: (imdbId: string) => `https://www.imdb.com/title/${imdbId}`,
    },
    tmdb: {
      home: () => 'https://www.themoviedb.org',
      media: (tmdbId: string, type: 'tv' | 'movie') =>
        `https://www.themoviedb.org/${type}/${tmdbId}`,
    },
    justWatch: () => 'https://www.justwatch.com',
    wikipediaHome: () => 'https://www.wikipedia.org',
    ccBySa4: () => 'https://creativecommons.org/licenses/by-sa/4.0/',
    x: (id: string) => `https://x.com/${id}`,
    instagram: (id: string) => `https://www.instagram.com/${id}`,
    facebook: (id: string) => `https://www.facebook.com/${id}`,
    wikipedia: (id: string, language = 'en') =>
      `https://${language}.wikipedia.org/wiki/${id}`,
    wikidata: (id: string) => `https://www.wikidata.org/wiki/${id}`,
    tiktok: (handle: string) => `https://www.tiktok.com/@${handle}`,
    youtube: (channelId: string) =>
      `https://www.youtube.com/channel/${channelId}`,
  },
  feedback: () => 'https://roadmap.trakt.tv',
  admin: () => 'https://admin.trakt.tv',
  api: {
    shareableImage: (type: 'movie' | 'show', slug: string) => {
      const basePath = `/api/shareable-image?type=${type}&slug=${slug}`;
      return {
        openGraph: () => `${basePath}&variant=open-graph`,
        feed: () => `${basePath}&variant=feed`,
        story: () => `${basePath}&variant=story`,
      };
    },
    trendingShareableImagePath: () => TRENDING_SHAREABLE_IMAGE_PATH,
    profileShareableImagePath: () => PROFILE_SHAREABLE_IMAGE_PATH,
    profileShareableImage: (slug: string) =>
      `${PROFILE_SHAREABLE_IMAGE_PATH}/${slug}`,
    mirShareableImage: ({
      slug,
      year,
      month,
    }: {
      slug: string;
      year: number;
      month: number;
    }) => `/users/${slug}/mir.jpg?year=${year}&month=${month}&shape=og`,
    yirShareableImage: ({
      slug,
      year,
      shape = 'og',
      slurm,
    }: {
      slug: string;
      year: number;
      shape?: 'og' | 'cover' | 'story';
      slurm?: string;
    }) =>
      `/users/${slug}/yir.jpg?year=${year}&shape=${shape}${slurm ? `&slurm=${encodeURIComponent(slurm)}` : ''}`,
    trendingShareableImage: (type: 'movie' | 'show') => {
      const basePath = `${TRENDING_SHAREABLE_IMAGE_PATH}?type=${type}`;
      return {
        openGraph: () => `${basePath}&variant=open-graph`,
      };
    },
  },
};
