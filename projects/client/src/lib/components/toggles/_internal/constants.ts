import type { EpisodeTypeFilter } from '$lib/features/calendar/models/EpisodeTypeFilter.ts';
import type { DiscoverMode } from '$lib/features/filters/models/DiscoverMode.ts';
import * as m from '$lib/features/i18n/messages.ts';
import type { CommentSortType } from '$lib/requests/models/CommentSortType.ts';
import type { RecommendedMode } from '$lib/requests/models/RecommendedMode.ts';
import type { RelatedMode } from '$lib/requests/models/RelatedMode.ts';
import type { ExploreListsOption } from '$lib/sections/lists/collections/ExploreListsOption.ts';
import type { ToggleOption } from '../ToggleOption.ts';

export type TogglerId =
  | 'social'
  | 'discover'
  | 'comment'
  | 'trivia'
  | 'progress'
  | 'activity'
  | 'library'
  | 'episodeType'
  | 'myLists'
  | 'exploreLists'
  | 'recommendedMode'
  | 'relatedMode';

type DiscoverToggleType = DiscoverMode;
type SocialToggleType = 'following' | 'followers' | 'requests';
type CommentToggleType = CommentSortType;
type TriviaToggleType = 'spoilers' | 'no-spoilers';
type ProgressToggleType = 'in-progress' | 'dropped' | 'completed' | 'ended';
type ActivityToggleType = 'reviews' | 'ratings';
type LibraryToggleType = 'plex' | 'other';
type EpisodeTypeToggleType = EpisodeTypeFilter;
type MyListsToggleType = 'smart' | 'personal' | 'liked' | 'shared';
type ExploreListsToggleType = ExploreListsOption;
type RecommendedModeToggleType = RecommendedMode;
type RelatedModeToggleType = RelatedMode;

type Toggler<T, K> = {
  id: T;
  options: ToggleOption<K>[];
  default: K;
};

export type TogglerValueMap = {
  social: SocialToggleType;
  discover: DiscoverToggleType;
  comment: CommentToggleType;
  trivia: TriviaToggleType;
  progress: ProgressToggleType;
  activity: ActivityToggleType;
  library: LibraryToggleType;
  episodeType: EpisodeTypeToggleType;
  myLists: MyListsToggleType;
  exploreLists: ExploreListsToggleType;
  recommendedMode: RecommendedModeToggleType;
  relatedMode: RelatedModeToggleType;
};

type ToggleDefinition<K extends TogglerId> = Toggler<K, TogglerValueMap[K]>;

const social: ToggleDefinition<'social'> = {
  id: 'social',
  default: 'following',
  options: [
    {
      value: 'following',
      text: m.button_text_following,
      label: m.button_label_following,
    },
    {
      value: 'followers',
      text: m.button_text_followers,
      label: m.button_label_followers,
    },
    {
      value: 'requests',
      text: m.button_text_follow_requests,
      label: m.button_label_follow_requests,
    },
  ],
};

const discover: ToggleDefinition<'discover'> = {
  id: 'discover',
  default: 'media',
  options: [
    {
      value: 'media',
      text: m.button_text_media,
      label: m.button_label_media,
    },
    {
      value: 'show',
      text: m.button_text_shows,
      label: m.button_label_shows,
    },
    {
      value: 'movie',
      text: m.button_text_movies,
      label: m.button_label_movies,
    },
  ],
};

const comment: ToggleDefinition<'comment'> = {
  id: 'comment',
  default: 'likes',
  options: [
    {
      value: 'likes',
      text: m.button_text_popular_comments,
      label: m.button_label_popular_comments,
    },
    {
      value: 'newest',
      text: m.button_text_recent_comments,
      label: m.button_label_recent_comments,
    },
  ],
};

const trivia: ToggleDefinition<'trivia'> = {
  id: 'trivia',
  default: 'no-spoilers',
  options: [
    {
      value: 'no-spoilers',
      text: m.button_text_trivia_no_spoilers,
      label: m.button_label_trivia_no_spoilers,
    },
    {
      value: 'spoilers',
      text: m.button_text_trivia_spoilers,
      label: m.button_label_trivia_spoilers,
    },
  ],
};

const progress: ToggleDefinition<'progress'> = {
  id: 'progress',
  default: 'completed',
  options: [
    {
      value: 'completed',
      text: m.button_text_progress_completed,
      label: m.button_label_progress_completed,
    },
    {
      value: 'ended',
      text: m.button_text_progress_ended,
      label: m.button_label_progress_ended,
    },
    {
      value: 'in-progress',
      text: m.button_text_progress_in_progress,
      label: m.button_label_progress_in_progress,
    },
    {
      value: 'dropped',
      text: m.button_text_progress_dropped,
      label: m.button_label_progress_dropped,
    },
  ],
};

const activity: ToggleDefinition<'activity'> = {
  id: 'activity',
  default: 'ratings',
  options: [
    {
      value: 'ratings',
      text: m.button_text_activity_ratings,
      label: m.button_label_activity_ratings,
    },
    {
      value: 'reviews',
      text: m.button_text_activity_reviews,
      label: m.button_label_activity_reviews,
    },
  ],
};

const library: ToggleDefinition<'library'> = {
  id: 'library',
  default: 'plex',
  options: [
    {
      value: 'plex',
      text: m.translated_value_library_digital,
      label: m.translated_value_library_digital,
    },
    {
      value: 'other',
      text: m.translated_value_library_custom,
      label: m.translated_value_library_custom,
    },
  ],
};

const episodeType: ToggleDefinition<'episodeType'> = {
  id: 'episodeType',
  default: 'all',
  options: [
    {
      value: 'all',
      text: m.button_text_episode_type_all,
      label: m.button_label_episode_type_all,
    },
    {
      value: 'premieres',
      text: m.button_text_episode_type_premieres,
      label: m.button_label_episode_type_premieres,
    },
    {
      value: 'finales',
      text: m.button_text_episode_type_finales,
      label: m.button_label_episode_type_finales,
    },
  ],
};

const myLists: ToggleDefinition<'myLists'> = {
  id: 'myLists',
  default: 'smart',
  options: [
    {
      value: 'smart',
      text: m.button_text_smart_lists,
      label: m.list_title_smart_lists,
    },
    {
      value: 'personal',
      text: m.button_text_personal,
      label: m.list_title_personal_lists,
    },
    {
      value: 'liked',
      text: m.list_title_liked_lists,
      label: m.list_title_liked_lists,
    },
    {
      value: 'shared',
      text: m.list_title_shared_lists,
      label: m.list_title_shared_lists,
    },
  ],
};

const exploreLists: ToggleDefinition<'exploreLists'> = {
  id: 'exploreLists',
  default: 'for-you',
  options: [
    {
      value: 'for-you',
      text: m.button_text_explore_lists_for_you,
      label: m.button_text_explore_lists_for_you,
    },
    {
      value: 'official',
      text: m.button_text_explore_lists_official,
      label: m.button_text_explore_lists_official,
    },
    {
      value: 'trending',
      text: m.button_text_explore_lists_trending,
      label: m.button_text_explore_lists_trending,
    },
    {
      value: 'popular',
      text: m.button_text_explore_lists_popular,
      label: m.button_text_explore_lists_popular,
    },
  ],
};

const recommendedMode: ToggleDefinition<'recommendedMode'> = {
  id: 'recommendedMode',
  default: 'out-now',
  options: [
    {
      value: 'out-now',
      text: m.button_text_recommended_mode_out_now,
      label: m.button_label_recommended_mode_out_now,
    },
    {
      value: 'coming-soon',
      text: m.button_text_recommended_mode_coming_soon,
      label: m.button_label_recommended_mode_coming_soon,
    },
  ],
};

const relatedMode: ToggleDefinition<'relatedMode'> = {
  id: 'relatedMode',
  default: 'personal',
  options: [
    {
      value: 'personal',
      text: m.button_text_related_mode_personal,
      label: m.button_label_related_mode_personal,
    },
    {
      value: 'standard',
      text: m.button_text_related_mode_standard,
      label: m.button_label_related_mode_standard,
    },
  ],
};

export const TOGGLERS: {
  [K in TogglerId]: Toggler<K, TogglerValueMap[K]>;
} = {
  social,
  discover,
  comment,
  trivia,
  progress,
  activity,
  library,
  episodeType,
  myLists,
  exploreLists,
  recommendedMode,
  relatedMode,
} as const;
