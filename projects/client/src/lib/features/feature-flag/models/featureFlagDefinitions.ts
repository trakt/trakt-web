import BookIcon from '$lib/components/icons/BookIcon.svelte';
import CalendarIcon from '$lib/components/icons/CalendarIcon.svelte';
import CelebrationIcon from '$lib/components/icons/CelebrationIcon.svelte';
import EditModeIcon from '$lib/components/icons/EditModeIcon.svelte';
import FastRewindIcon from '$lib/components/icons/FastRewindIcon.svelte';
import LaurelIcon from '$lib/components/icons/LaurelIcon.svelte';
import HourglassIcon from '$lib/components/icons/HourglassIcon.svelte';
import MatchIcon from '$lib/components/icons/MatchIcon.svelte';
import PeopleIcon from '$lib/components/icons/PeopleIcon.svelte';
import SparkleIcon from '$lib/components/icons/SparkleIcon.svelte';
import SparkleStarIcon from '$lib/components/icons/SparkleStarIcon.svelte';
import { m } from '$lib/features/i18n/messages.ts';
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
  [FeatureFlag.PersonalizedRelated]: {
    icon: SparkleStarIcon,
    title: () => m.preview_feature_title_personalized_related(),
    addedAt: new Date('2026-11-02'),
    description: () => m.preview_feature_description_personalized_related(),
    audience: 'director',
  },
  [FeatureFlag.AnticipatedRecommendations]: {
    icon: HourglassIcon,
    title: () => m.preview_feature_title_anticipated_recommendations(),
    addedAt: new Date('2026-11-08'),
    description: () =>
      m.preview_feature_description_anticipated_recommendations(),
    audience: 'director',
  },
  [FeatureFlag.InsightsCard]: {
    icon: MatchIcon,
    title: () => m.preview_feature_title_insights_card(),
    addedAt: new Date('2026-11-08'),
    description: () => m.preview_feature_description_insights_card(),
    audience: 'director',
  },
  [FeatureFlag.Awards]: {
    icon: LaurelIcon,
    title: () => m.preview_feature_title_awards(),
    addedAt: new Date('2026-11-10'),
    description: () => m.preview_feature_description_awards(),
    audience: 'director',
  },
  [FeatureFlag.MonthInReviewRedesign]: {
    icon: CalendarIcon,
    title: () => m.preview_feature_title_month_in_review_redesign(),
    addedAt: new Date('2026-11-12'),
    description: () => m.preview_feature_description_month_in_review_redesign(),
    audience: 'director',
  },
  [FeatureFlag.Onboarding]: {
    icon: CelebrationIcon,
    title: () => m.preview_feature_title_onboarding(),
    addedAt: new Date('2026-10-14'),
    description: () => m.preview_feature_description_onboarding(),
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
    addedAt: new Date('2026-11-17'),
    description: () => m.preview_feature_description_character_portraits(),
    audience: 'director',
  },
  [FeatureFlag.MovieLore]: {
    icon: BookIcon,
    title: () => m.preview_feature_title_movie_lore(),
    addedAt: new Date('2026-11-27'),
    description: () => m.preview_feature_description_movie_lore(),
    audience: 'vip',
  },
};
