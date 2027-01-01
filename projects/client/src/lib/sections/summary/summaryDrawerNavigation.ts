import { DRAWER_VIEW_PARAM } from '$lib/components/drawer/constants/index.ts';
import { drawerNavigation } from '$lib/components/drawer/drawerNavigation.ts';
import {
  type CrewPosition,
  crewPositionSchema,
} from '$lib/requests/models/CrewPosition.ts';
import { SummaryDrawers } from '$lib/sections/summary/SummaryDrawers.ts';
import {
  COMMENT_ID_PARAM,
  EPISODE_PARAM,
  SEASON_PARAM,
  CREDITED_POSITION_PARAM,
  CREDITED_SHOW_PARAM,
  SHOW_REPLIES_PARAM,
  SOURCE_PARAM,
  TAB_PARAM,
  TOPIC_PARAM,
} from '$lib/sections/summary/constants.ts';

type CommentDrawerParams = {
  [COMMENT_ID_PARAM]: string;
  [SHOW_REPLIES_PARAM]?: string;
};

const commentDrawerParams: CommentDrawerParams = {
  [COMMENT_ID_PARAM]: '',
  [SHOW_REPLIES_PARAM]: '',
};

type LoreDrawerParams = {
  [TAB_PARAM]: string;
  [TOPIC_PARAM]?: string;
};

const loreDrawerParams: LoreDrawerParams = {
  [TAB_PARAM]: '',
  [TOPIC_PARAM]: '',
};

const summaryDrawerParams = {
  [SummaryDrawers.Comments]: commentDrawerParams,
  [SummaryDrawers.Review]: commentDrawerParams,
  [SummaryDrawers.Episode]: { [EPISODE_PARAM]: '', [SEASON_PARAM]: '' },
  /* The seasons drawer can be asked to open on an episode - the rail's edge
     badges send the one its window cuts off at. */
  [SummaryDrawers.Seasons]: { [EPISODE_PARAM]: '' },
  [SummaryDrawers.Sentiment]: { [TAB_PARAM]: '' },
  [SummaryDrawers.SeasonRecap]: { [TAB_PARAM]: '' },
  [SummaryDrawers.Awards]: { [SOURCE_PARAM]: '' },
  [SummaryDrawers.MovieLore]: loreDrawerParams,
  [SummaryDrawers.ShowLore]: loreDrawerParams,
  [SummaryDrawers.PersonEpisodes]: {
    [CREDITED_SHOW_PARAM]: '',
    [CREDITED_POSITION_PARAM]: '',
  },
} satisfies Partial<Record<SummaryDrawers, Record<string, string>>>;

type CommentDrawerSource = {
  id: number;
  showReplies?: boolean;
};

function toCommentDrawerParams(
  source?: CommentDrawerSource,
): CommentDrawerParams | undefined {
  if (source == null) return undefined;
  if (!source.showReplies) return { [COMMENT_ID_PARAM]: String(source.id) };

  return {
    [COMMENT_ID_PARAM]: String(source.id),
    [SHOW_REPLIES_PARAM]: 'true',
  };
}

function mapToDrawer(value: string | Nil) {
  return (
    Object.values(SummaryDrawers).find((drawer) => drawer === value) ?? null
  );
}

export function summaryDrawerNavigation(searchParams?: URLSearchParams) {
  // `season` is the show page's active-season tab state. The episode drawer
  // sets it on open, but closing must keep it: stripping it flips the page's
  // `currentSeason` to NaN, tearing down and remounting the whole page.
  const { buildDrawerLink, openDrawer, close, closeParams } = drawerNavigation(
    summaryDrawerParams,
    {
      persistentKeys: [SEASON_PARAM],
    },
  );
  const drawer = mapToDrawer(searchParams?.get(DRAWER_VIEW_PARAM));
  const commentId = searchParams?.get(COMMENT_ID_PARAM);
  const parsedCommentId = commentId != null ? Number(commentId) : undefined;
  const sourceCommentId =
    parsedCommentId != null && Number.isFinite(parsedCommentId)
      ? parsedCommentId
      : undefined;
  const showSourceReplies = searchParams?.get(SHOW_REPLIES_PARAM) === 'true';
  const episodeNumber = searchParams?.get(EPISODE_PARAM);
  const parsedEpisode =
    episodeNumber != null ? Number(episodeNumber) : undefined;
  const sourceEpisode =
    parsedEpisode != null && !Number.isNaN(parsedEpisode)
      ? parsedEpisode
      : undefined;

  const sourceCreditedShow =
    searchParams?.get(CREDITED_SHOW_PARAM) || undefined;
  const sourceCreditedPosition = crewPositionSchema.safeParse(
    searchParams?.get(CREDITED_POSITION_PARAM),
  ).data;

  return {
    drawer,
    sourceCreditedShow,
    sourceCreditedPosition,
    sourceCommentId,
    showSourceReplies,
    sourceEpisode,
    close,
    closeCommentDrawer: () =>
      drawer === SummaryDrawers.Episode
        ? closeParams(COMMENT_ID_PARAM, SHOW_REPLIES_PARAM)
        : close(),
    buildDrawerLink,
    buildEpisodeDrawerLink: ({
      season,
      episode,
    }: {
      season: number;
      episode: number;
    }) =>
      buildDrawerLink(SummaryDrawers.Episode, {
        [EPISODE_PARAM]: String(episode),
        [SEASON_PARAM]: String(season),
      }),
    /** The seasons drawer, optionally opened on a given episode. */
    buildSeasonsDrawerLink: (episode?: number) =>
      buildDrawerLink(
        SummaryDrawers.Seasons,
        episode != null ? { [EPISODE_PARAM]: String(episode) } : undefined,
      ),
    /** The episodes a person is credited on in one show, for one position. */
    buildPersonEpisodesDrawerLink: ({
      showSlug,
      position,
    }: {
      showSlug: string;
      position: CrewPosition;
    }) =>
      buildDrawerLink(SummaryDrawers.PersonEpisodes, {
        [CREDITED_SHOW_PARAM]: showSlug,
        [CREDITED_POSITION_PARAM]: position,
      }),
    buildCommentsDrawerLink: (source?: CommentDrawerSource) =>
      buildDrawerLink(SummaryDrawers.Comments, toCommentDrawerParams(source)),
    buildReviewDrawerLink: (id: number) =>
      buildDrawerLink(SummaryDrawers.Review, {
        [COMMENT_ID_PARAM]: String(id),
      }),
    openReviewDrawer: (source: CommentDrawerSource) =>
      openDrawer(SummaryDrawers.Review, toCommentDrawerParams(source)),
  };
}
