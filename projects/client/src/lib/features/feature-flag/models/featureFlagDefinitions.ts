import BookIcon from '$lib/components/icons/BookIcon.svelte';
import CoverImageIcon from '$lib/components/icons/CoverImageIcon.svelte';
import CrewIcon from '$lib/components/icons/CrewIcon.svelte';
import DropIcon from '$lib/components/icons/DropIcon.svelte';
import EditModeIcon from '$lib/components/icons/EditModeIcon.svelte';
import GridIcon from '$lib/components/icons/GridIcon.svelte';
import FastRewindIcon from '$lib/components/icons/FastRewindIcon.svelte';
import LaurelIcon from '$lib/components/icons/LaurelIcon.svelte';
import HourglassIcon from '$lib/components/icons/HourglassIcon.svelte';
import PeopleIcon from '$lib/components/icons/PeopleIcon.svelte';
import FriendsIcon from '$lib/components/icons/FriendsIcon.svelte';
import SparkleIcon from '$lib/components/icons/SparkleIcon.svelte';
import SparkleStarIcon from '$lib/components/icons/SparkleStarIcon.svelte';
import { m } from '$lib/features/i18n/messages.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import type { Component } from 'svelte';
import { FeatureFlag } from './FeatureFlag.ts';

type FeatureFlagLink = {
  href: string;
  label: () => string;
};

type FeatureFlagDefinition = {
  icon: Component;
  title: () => string;
  addedAt: Date;
  description?: (() => string | null) | null;
  featureLink?: (() => FeatureFlagLink | null) | null;
  audience?: 'director' | 'vip';
};

type FeatureFlagDefinitions = Readonly<
  Record<FeatureFlag, FeatureFlagDefinition>
>;

export const featureFlagDefinitions: FeatureFlagDefinitions = {
  [FeatureFlag.EditMode]: {
    icon: EditModeIcon,
    title: () => m.preview_feature_title_edit_mode(),
    addedAt: new Date('2026-04-30'),
    description: () => m.preview_feature_description_edit_mode(),
  },
  [FeatureFlag.Rewatching]: {
    icon: FastRewindIcon,
    title: () => m.preview_feature_title_rewatch(),
    addedAt: new Date('2026-06-19'),
    description: () => m.preview_feature_description_rewatch(),
  },
  [FeatureFlag.YearInReview2026]: {
    icon: SparkleIcon,
    title: () => m.preview_feature_title_year_in_review_2026(),
    addedAt: new Date('2026-09-29'),
    description: () => m.preview_feature_description_year_in_review_2026(),
    audience: 'director',
  },
  [FeatureFlag.VipVeteran]: {
    icon: SparkleStarIcon,
    title: () => m.preview_feature_title_vip_veteran(),
    addedAt: new Date('2026-11-09'),
    description: () => m.preview_feature_description_vip_veteran(),
  },
  [FeatureFlag.SeasonRecap]: {
    icon: HourglassIcon,
    title: () => m.preview_feature_title_season_recap(),
    addedAt: new Date('2026-10-27'),
    description: () => m.preview_feature_description_season_recap(),
    audience: 'vip',
  },
  [FeatureFlag.AnticipatedRecommendations]: {
    icon: HourglassIcon,
    title: () => m.preview_feature_title_anticipated_recommendations(),
    addedAt: new Date('2026-11-08'),
    description: () =>
      m.preview_feature_description_anticipated_recommendations(),
    audience: 'director',
  },
  [FeatureFlag.Awards]: {
    icon: LaurelIcon,
    title: () => m.preview_feature_title_awards(),
    addedAt: new Date('2026-11-10'),
    description: () => m.preview_feature_description_awards(),
    audience: 'director',
  },
  [FeatureFlag.LivingPoster]: {
    icon: SparkleIcon,
    title: () => m.preview_feature_title_living_poster(),
    addedAt: new Date('2026-11-16'),
    description: () => m.preview_feature_description_living_poster(),
    audience: 'director',
  },
  [FeatureFlag.CharacterPortraits]: {
    icon: PeopleIcon,
    title: () => m.preview_feature_title_character_portraits(),
    addedAt: new Date('2026-12-07'),
    description: () => m.preview_feature_description_character_portraits(),
    audience: 'vip',
  },
  [FeatureFlag.MovieLore]: {
    icon: BookIcon,
    title: () => m.preview_feature_title_movie_lore(),
    addedAt: new Date('2026-11-27'),
    description: () => m.preview_feature_description_movie_lore(),
    audience: 'vip',
  },
  [FeatureFlag.SocialHub]: {
    icon: FriendsIcon,
    title: () => m.preview_feature_title_social_hub(),
    addedAt: new Date('2026-12-07'),
    description: () => m.preview_feature_description_social_hub(),
    featureLink: () => ({
      href: UrlBuilder.social.home(),
      label: () => m.link_label_open_social_hub(),
    }),
    audience: 'vip',
  },
  [FeatureFlag.SummaryHeaderMasthead]: {
    icon: CoverImageIcon,
    title: () => m.preview_feature_title_summary_header_masthead(),
    addedAt: new Date('2026-10-28'),
    description: () => m.preview_feature_description_summary_header_masthead(),
    audience: 'director',
  },
  [FeatureFlag.PeopleHeaderMasthead]: {
    icon: CrewIcon,
    title: () => m.preview_feature_title_people_header_masthead(),
    addedAt: new Date('2026-10-28'),
    description: () => m.preview_feature_description_people_header_masthead(),
    audience: 'director',
  },
  [FeatureFlag.SummaryGlanceStrip]: {
    icon: SparkleStarIcon,
    title: () => m.preview_feature_title_summary_glance_strip(),
    addedAt: new Date('2026-10-28'),
    description: () => m.preview_feature_description_summary_glance_strip(),
    audience: 'director',
  },
  [FeatureFlag.PosterGradientBackdrop]: {
    icon: DropIcon,
    title: () => m.preview_feature_title_poster_gradient_backdrop(),
    addedAt: new Date('2026-10-28'),
    description: () => m.preview_feature_description_poster_gradient_backdrop(),
    audience: 'director',
  },
  [FeatureFlag.ManyFaces]: {
    icon: PeopleIcon,
    title: () => m.preview_feature_title_many_faces(),
    addedAt: new Date('2026-12-04'),
    description: () => m.preview_feature_description_many_faces(),
    audience: 'director',
  },
  [FeatureFlag.SeeAll3]: {
    icon: GridIcon,
    title: () => m.preview_feature_title_see_all_3(),
    addedAt: new Date('2026-11-24'),
    description: () => m.preview_feature_description_see_all_3(),
    audience: 'director',
  },
};
