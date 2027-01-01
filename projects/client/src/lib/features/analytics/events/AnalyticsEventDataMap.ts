import type { ExperimentAnalyticsData } from '$lib/features/experiment/models/ExperimentAnalyticsData.ts';
import type { ShareMethod } from '$lib/components/buttons/share/models/ShareMethod.ts';
import type { IssueReportTrackingType } from '$lib/features/issue-report/models/IssueReportTrackingType.ts';
import type { LivingPosterTiltOutcome } from '$lib/features/living-poster/models/LivingPosterTiltOutcome.ts';
import type { LoginSource } from '$lib/features/auth/models/LoginSource.ts';
import type { FeatureFlag } from '$lib/features/feature-flag/models/FeatureFlag.ts';
import type { ReportableType } from '$lib/features/report/models/ReportableType.ts';
import type { ReportError } from '$lib/features/report/models/ReportError.ts';
import type { ReportReason } from '$lib/features/report/models/ReportReason.ts';
import type { SearchResultPosition } from '$lib/features/search/models/SearchResultPosition.ts';
import type { GifPickerSource } from '$lib/features/gif-picker/GifPickerSource.ts';
import type { OfflineActionEndpoint } from '$lib/features/offline/models/OfflineActionEndpoint.ts';
import type { ShareArrivalOutcome } from '$lib/features/share-arrival/models/ShareArrivalOutcome.ts';
import type { BrandingBackdrop } from '$lib/sections/branding/models/BrandingBackdrop.ts';
import type { LogoFormat } from '$lib/sections/branding/models/LogoFormat.ts';
import type { LogoSize } from '$lib/sections/branding/models/LogoSize.ts';
import type { Theme } from '$lib/features/theme/models/Theme.ts';
import type { ExtendedMediaType } from '$lib/requests/models/ExtendedMediaType.ts';
import type { MediaType } from '$lib/requests/models/MediaType.ts';
import type { AwardsOpenSource } from '$lib/sections/summary/components/awards/models/AwardsOpenSource.ts';
import type { MediaVideoType } from '$lib/requests/models/MediaVideo.ts';
import type { NoteType } from '$lib/requests/models/NoteType.ts';
import type { RecommendedMode } from '$lib/requests/models/RecommendedMode.ts';
import type { RelatedMode } from '$lib/requests/models/RelatedMode.ts';
import type { SearchMode } from '$lib/requests/queries/search/models/SearchMode.ts';
import type { CtaType } from '$lib/sections/lists/components/cta/models/Cta.ts';
import type { DiscoverMode } from '../../filters/models/DiscoverMode.ts';
import type { FilterMode } from '../../filters/models/FilterMode.ts';
import type { EpisodeTab } from '$lib/sections/summary/components/episode-drawer/models/EpisodeTab.ts';
import type { InsightsOpenSource } from '$lib/sections/summary/components/sentiment/models/InsightsOpenSource.ts';
import type { InsightsTab } from '$lib/sections/summary/components/sentiment/models/InsightsTab.ts';
import type { TodayCloseReason } from '$lib/sections/today/models/TodayCloseReason.ts';
import type { TodayDayKind } from '$lib/sections/today/models/TodayDayKind.ts';
import type { TodayGrouping } from '$lib/sections/today/models/TodayGrouping.ts';
import type { TodayOpenSource } from '$lib/sections/today/models/TodayOpenSource.ts';
import type { TodayStoryAction } from '$lib/sections/today/models/TodayStoryAction.ts';
import type { TodayStoryFrame } from '$lib/sections/today/models/TodayStoryFrame.ts';
import type { TodayStoryGroup } from '$lib/sections/today/models/TodayStoryGroup.ts';
import type { VipFlow } from '$lib/features/upsell/models/VipFlow.ts';
import type { VipUpsellSource } from '$lib/features/upsell/models/VipUpsellSource.ts';
import { AnalyticsEvent } from './AnalyticsEvent.ts';

type SourceType = { source: string };

// The SvelteKit route template (`/movies/[slug]`), never a resolved path. HAL
// cannot tell a template from a real path shaped like one, so a `pathname` here
// would write user slugs into the dataset.
type PageViewType = { route: string };

type ActionType = { action: 'add' | 'remove' };
type RatingType =
  | { action: 'added' | 'changed'; rating: number; source?: string }
  | {
      action: 'removed';
      source?: string;
    };
type FilterType = { id: string; action: 'set' | 'reset'; mode: FilterMode };
type FiltersType = { action: 'save' | 'reset' };
type CheckInType = { type: 'episode' | 'movie'; action: 'start' | 'stop' };
type FollowType = {
  action: 'follow' | 'unfollow' | 'cancel-follow-request';
};
type BlockType = { action: 'block' | 'unblock' };
type ExtrasType = { slug: string; type: MediaVideoType };
// `matched_on` records which rewording resolved the track. It is deliberately
// absent from the UI and reported here instead, so match quality can be
// measured against how often a track actually gets played. Left an open string
// so a tier added upstream arrives as itself rather than as a neighbour.
type SoundtrackType = SourceType & {
  position: number;
  matched_on: string;
};
type CommentType = {
  action: 'post' | 'reply' | 'edit';
  type: 'text' | 'gif' | 'text-and-gif';
  mentions: 'user' | 'none';
};
type ReactionType = {
  action: 'add' | 'remove';
  type: 'comment' | MediaType;
  source?: string;
};
type CalendarType = { action: 'reset' | 'next' | 'previous' };
type CalendarFeedType = { action: 'subscribe' | 'copy'; mode: DiscoverMode };
type StreamOnType = SourceType;
type CtaDataType = { type: CtaType };
type DrilldownType = SourceType & {
  type?: string;
  position?: SearchResultPosition;
};
type SearchType = { mode: SearchMode };
type ListCollaboratorType = {
  action:
    | 'add'
    | 'remove'
    | 'leave'
    | 'limit-reached'
    | 'view-moved'
    | 'offer'
    | 'offer-open';
};
type ReportOpenType = { type: ReportableType };
type ReportType = {
  type: ReportableType;
  reason: ReportReason;
  outcome: 'sent' | ReportError;
};
type SpoilerRevealType = { type: 'episode' | 'movie' | 'show' | 'comment' };
type GifPickerType = {
  action: 'open' | 'category' | 'select';
  source: GifPickerSource;
};
type DeleteAccountType = {
  action: 'start' | 'confirm' | 'complete' | 'fail';
  exportFirst?: 'yes' | 'no';
};
type ShareType = DrilldownType &
  ExperimentAnalyticsData & { method?: ShareMethod };
type SharePromptType = {
  source: 'watchlist-prompt' | 'watched-prompt';
  type: MediaType;
};
type CoverImageType = { type: ExtendedMediaType };
type DiscoverType = SourceType & { mode: DiscoverMode };
type RecommendedModeType = SourceType & { mode: RecommendedMode };
type RelatedModeType = SourceType & { mode: RelatedMode };
type RecommendationWhyType = { reason: 'people' | 'titles' | 'empty' };
type SeasonalFilterType = { id: string; state: 'enabled' | 'disabled' };
type LinkType = SourceType & { target: string };
type BannerDismissType = { id: string; value: string };
type GettingStartedStartType = { set: string; done: number };
type GettingStartedOpenType = { set: string; done: number; total: number };
type GettingStartedSkipType = {
  set: string;
  step: string;
  action: 'skip' | 'undo';
};
type GettingStartedStepType = {
  set: string;
  step: string;
  source: 'action' | 'account';
};
type GettingStartedEndType = {
  set: string;
  outcome: 'complete' | 'retire';
  skipped: number;
};
type SortType = { sortBy: string; sortHow: string };
type WatchlistCleanupType = {
  action:
    | 'open'
    | 'remove'
    | 'remove-all'
    | 'undo'
    | 'review'
    | 'drop'
    | 'keep'
    | 'review-done';
};
type LikeType = { action: 'like' | 'unlike' };
type VipUpsellType = { source: VipUpsellSource };
type VipFunnelType = { source: VipUpsellSource; flow: VipFlow };
type VipCheckoutType = VipFunnelType & { plan: string };
type VipCheckoutFailedType = VipCheckoutType & { error: string };
type VipConfirmFailedType = VipCheckoutType & { error: string };
type VipGateType = { feature: 'notes' };
type VipCancelType = {
  reason?: string;
  tenure?: string;
  offer?: string;
  gateway?: string;
};
type ImportInitiatedType = { source: string };
type ImportCompletedType = {
  source: string;
  totalItems: number;
  historyCount: number;
  watchlistCount: number;
  ratingsCount: number;
  favoritesCount: number;
  successCount: number;
  failedCount: number;
  unresolvedCount: number;
  ambiguousCount: number;
  duration: number;
};
type ImportFailedType = { source: string; error: string };
type ExportCompletedType = {
  duration: number;
  endpointCount: number;
  failedCount: number;
};
type ExportFailedType = { error: string };

type ClearInitiatedType = { source: string };
type ClearCompletedType = {
  source: string;
  totalItems: number;
  successCount: number;
  failedCount: number;
  duration: number;
};
type ClearFailedType = { source: string; error: string };

type TodayOpenType = { source: TodayOpenSource; state: 'unseen' | 'seen' };
type TodayStoryType = { type: TodayStoryGroup['type'] };
type TodayCloseType = {
  reason: TodayCloseReason;
  duration: number;
  frames: number;
  groups: number;
};
type TodayActionType = {
  action: TodayStoryAction;
  frame: TodayStoryFrame['type'];
};
type TodayGroupingType = { grouping: TodayGrouping };
type TodayDayType = { day: TodayDayKind };

type MixtapeOpenType = { source: string; type: MediaType };
type MixtapePickType = {
  source: 'grid' | 'closest' | 'search';
  type: MediaType;
  picks: number;
};
type MixtapeNoFitsType = { type: MediaType; picks: number };
type MixtapeMixType = { type: MediaType; picks: number; fits: number };
type MixtapeResultType = {
  action: 'open' | 'skip' | 'watchlist';
  position: string;
  type: MediaType;
};

type InsightsOpenType = { source: InsightsOpenSource; tab: InsightsTab };
type InsightsTabType = { tab: InsightsTab };
type EpisodeTabType = { tab: EpisodeTab };
type RecapTabType = { tab: 'recap' | 'story' };
type RecapStoryType = {
  action: 'start' | 'complete';
  from: 'season' | 'start';
};
type MovieLoreTabType = { tab: 'setup' | 'lore' };
type BrandingDownloadType = {
  format: LogoFormat;
  size: LogoSize | 'vector';
  scope: 'logo' | 'kit';
  backdrop: BrandingBackdrop;
};
type ReviewViewType = {
  tier: 'free' | 'vip';
  owner: 'me' | 'other';
};

type ReviewReelType = {
  trigger: 'replay' | 'link' | 'auto';
  owner: 'me' | 'other';
};

type OnboardingStepType = {
  step: 'intro' | 'import' | 'outro';
  action: 'view' | 'skip' | 'complete';
};

type PlexSettingType = {
  section: 'feeds' | 'libraries';
  setting: string;
  state: 'on' | 'off';
};

type StreamingServiceType = {
  action: 'connect' | 'sync' | 'unlink' | 'undo';
  service?: string;
};

export type AnalyticsEventDataMap = {
  [AnalyticsEvent.PageView]: PageViewType;
  [AnalyticsEvent.EnterLite]: never;
  [AnalyticsEvent.PublicRedirect]: never;
  [AnalyticsEvent.NonVipRedirect]: never;
  [AnalyticsEvent.Cta]: CtaDataType;
  [AnalyticsEvent.DiscoverMode]: DiscoverType;

  [AnalyticsEvent.Theme]: { theme: Theme };
  [AnalyticsEvent.Locale]: { locale: string };
  [AnalyticsEvent.Link]: LinkType;
  [AnalyticsEvent.Filter]: FilterType;
  [AnalyticsEvent.Filters]: FiltersType;
  [AnalyticsEvent.Drilldown]: DrilldownType;
  [AnalyticsEvent.SummaryDrilldown]: DrilldownType;
  [AnalyticsEvent.Search]: SearchType;
  [AnalyticsEvent.Share]: ShareType;
  [AnalyticsEvent.ShareOpen]: DrilldownType;
  [AnalyticsEvent.SharePrompt]: SharePromptType;
  [AnalyticsEvent.CopyWebhook]: { provider: 'plex' | 'jellyfin' };
  [AnalyticsEvent.ShareArrival]: {
    type: string;
    outcome: ShareArrivalOutcome;
  };

  [AnalyticsEvent.Drop]: { type: MediaType };
  [AnalyticsEvent.Restore]: never;
  [AnalyticsEvent.MarkAsWatched]: ActionType;
  [AnalyticsEvent.Watchlist]: ActionType;
  [AnalyticsEvent.List]: ActionType;
  [AnalyticsEvent.RemoveFromHistory]: never;
  [AnalyticsEvent.React]: ReactionType;
  [AnalyticsEvent.AddComment]: CommentType;
  [AnalyticsEvent.DeleteComment]: never;
  [AnalyticsEvent.Rate]: RatingType;
  [AnalyticsEvent.CheckIn]: CheckInType;
  [AnalyticsEvent.Extras]: ExtrasType;
  [AnalyticsEvent.Trailer]: { slug: string };
  [AnalyticsEvent.Awards]: {
    source: AwardsOpenSource;
    type: 'movie' | 'show' | 'person';
  };
  [AnalyticsEvent.PersonEpisodes]: never;
  [AnalyticsEvent.Soundtrack]: SoundtrackType;
  [AnalyticsEvent.StreamOn]: StreamOnType;
  [AnalyticsEvent.HideRecommendation]: { type: MediaType };

  [AnalyticsEvent.Settings]: { settings: string };
  [AnalyticsEvent.CoverImage]: CoverImageType;

  [AnalyticsEvent.Follow]: FollowType;
  [AnalyticsEvent.Block]: BlockType;

  [AnalyticsEvent.ListEdit]: never;
  [AnalyticsEvent.ListDelete]: never;
  [AnalyticsEvent.ListCreate]: never;
  [AnalyticsEvent.ListSort]: SortType;
  [AnalyticsEvent.ListLike]: LikeType;

  [AnalyticsEvent.CalendarPeriod]: CalendarType;
  [AnalyticsEvent.CalendarFeed]: CalendarFeedType;

  [AnalyticsEvent.SeasonalFilter]: SeasonalFilterType;

  [AnalyticsEvent.BannerDismiss]: BannerDismissType;
  [AnalyticsEvent.GettingStartedStart]: GettingStartedStartType;
  [AnalyticsEvent.GettingStartedOpen]: GettingStartedOpenType;
  [AnalyticsEvent.GettingStartedSkip]: GettingStartedSkipType;
  [AnalyticsEvent.GettingStartedStep]: GettingStartedStepType;
  [AnalyticsEvent.GettingStartedEnd]: GettingStartedEndType;

  [AnalyticsEvent.VipUpsell]: VipUpsellType;
  [AnalyticsEvent.VipUpsellImpression]: VipUpsellType;

  [AnalyticsEvent.VipView]: VipFunnelType;
  [AnalyticsEvent.VipUpgrade]: VipCheckoutType;
  [AnalyticsEvent.VipCheckoutFailed]: VipCheckoutFailedType;
  [AnalyticsEvent.VipCheckoutCanceled]: VipCheckoutType;
  [AnalyticsEvent.VipConfirmed]: VipCheckoutType;
  [AnalyticsEvent.VipConfirmFailed]: VipConfirmFailedType;
  [AnalyticsEvent.VipGate]: VipGateType;
  [AnalyticsEvent.VipManage]: never;
  [AnalyticsEvent.VipCancel]: VipCancelType;
  [AnalyticsEvent.VipReturn]: { source: VipUpsellSource };

  [AnalyticsEvent.SmartListDelete]: never;
  [AnalyticsEvent.SmartListCreate]: never;
  [AnalyticsEvent.SmartListUpdate]: never;

  [AnalyticsEvent.AddNote]: { type: NoteType };
  [AnalyticsEvent.DeleteNote]: { type: NoteType };
  [AnalyticsEvent.EditNote]: { type: NoteType };

  // Data Import
  [AnalyticsEvent.ImportInitiated]: ImportInitiatedType;
  [AnalyticsEvent.ImportCompleted]: ImportCompletedType;
  [AnalyticsEvent.ImportFailed]: ImportFailedType;

  // Data Export
  // No `isVip`: redundant with `user_type`, which rides on every event.
  [AnalyticsEvent.ExportInitiated]: never;
  [AnalyticsEvent.ExportCompleted]: ExportCompletedType;
  [AnalyticsEvent.ExportFailed]: ExportFailedType;

  // Data Clear
  [AnalyticsEvent.ClearInitiated]: ClearInitiatedType;
  [AnalyticsEvent.ClearCompleted]: ClearCompletedType;
  [AnalyticsEvent.ClearFailed]: ClearFailedType;

  // Today
  [AnalyticsEvent.TodayOpen]: TodayOpenType;
  [AnalyticsEvent.TodayStory]: TodayStoryType;
  [AnalyticsEvent.TodayClose]: TodayCloseType;
  [AnalyticsEvent.TodayAction]: TodayActionType;
  [AnalyticsEvent.TodayGrouping]: TodayGroupingType;
  [AnalyticsEvent.TodayDay]: TodayDayType;

  [AnalyticsEvent.MixtapeOpen]: MixtapeOpenType;
  [AnalyticsEvent.MixtapePick]: MixtapePickType;
  [AnalyticsEvent.MixtapeNoFits]: MixtapeNoFitsType;
  [AnalyticsEvent.MixtapeMix]: MixtapeMixType;
  [AnalyticsEvent.MixtapeResult]: MixtapeResultType;

  [AnalyticsEvent.InsightsOpen]: InsightsOpenType;
  [AnalyticsEvent.InsightsTab]: InsightsTabType;

  [AnalyticsEvent.EpisodeTab]: EpisodeTabType;
  [AnalyticsEvent.EpisodeSwitch]: never;

  [AnalyticsEvent.MonthReviewView]: ReviewViewType;
  [AnalyticsEvent.YearReviewView]: ReviewViewType;
  [AnalyticsEvent.YearReviewReel]: ReviewReelType;
  [AnalyticsEvent.RecapOpen]: never;
  [AnalyticsEvent.RecapTab]: RecapTabType;
  [AnalyticsEvent.RecapReveal]: never;
  [AnalyticsEvent.RecapChapter]: never;
  [AnalyticsEvent.RecapStory]: RecapStoryType;
  [AnalyticsEvent.MovieLoreOpen]: never;
  [AnalyticsEvent.MovieLoreTab]: MovieLoreTabType;
  [AnalyticsEvent.MovieLoreReveal]: never;
  [AnalyticsEvent.MovieLoreChapter]: never;
  [AnalyticsEvent.MovieLoreStory]: { action: 'start' | 'complete' };
  [AnalyticsEvent.ShowLoreOpen]: never;
  [AnalyticsEvent.ShowLoreTab]: MovieLoreTabType;
  [AnalyticsEvent.ShowLoreReveal]: never;
  [AnalyticsEvent.ShowLoreChapter]: never;
  [AnalyticsEvent.ShowLoreStory]: { action: 'start' | 'complete' };

  [AnalyticsEvent.BrandingDownload]: BrandingDownloadType;

  [AnalyticsEvent.Favorite]: ActionType;
  [AnalyticsEvent.Rewatching]: { action: 'start' | 'stop' };

  [AnalyticsEvent.LoginStart]: { source: LoginSource };
  [AnalyticsEvent.LoginComplete]: never;
  [AnalyticsEvent.LoginFailed]: { error: string };
  [AnalyticsEvent.Logout]: never;

  [AnalyticsEvent.OnboardingStep]: OnboardingStepType;

  [AnalyticsEvent.PlexConnect]: { action: 'start' | 'complete' | 'fail' };
  [AnalyticsEvent.PlexSync]: { action: 'sync-now' | 'retry' };
  [AnalyticsEvent.PlexServer]: { action: 'save' | 'remove' };
  [AnalyticsEvent.PlexSetting]: PlexSettingType;

  [AnalyticsEvent.StreamingService]: StreamingServiceType;

  [AnalyticsEvent.PreviewFeature]: { id: FeatureFlag; state: 'on' | 'off' };

  [AnalyticsEvent.OfflineQueued]: { type: OfflineActionEndpoint };
  [AnalyticsEvent.OfflineReplayed]: {
    type: OfflineActionEndpoint;
    outcome: 'done' | 'failed';
  };

  [AnalyticsEvent.PwaInstall]: { outcome: 'accepted' | 'dismissed' };

  [AnalyticsEvent.RecommendedMode]: RecommendedModeType;
  [AnalyticsEvent.RelatedMode]: RelatedModeType;
  [AnalyticsEvent.RecommendationWhy]: RecommendationWhyType;

  [AnalyticsEvent.ListCollaborator]: ListCollaboratorType;
  [AnalyticsEvent.SharedByOpen]: never;
  [AnalyticsEvent.WatchlistCleanup]: WatchlistCleanupType;
  [AnalyticsEvent.ReportOpen]: ReportOpenType;
  [AnalyticsEvent.Report]: ReportType;
  [AnalyticsEvent.SpoilerReveal]: SpoilerRevealType;
  [AnalyticsEvent.GifPicker]: GifPickerType;
  [AnalyticsEvent.RevokeApp]: never;
  [AnalyticsEvent.DeleteAccount]: DeleteAccountType;

  [AnalyticsEvent.IssueReportOpen]: IssueReportTrackingType;
  [AnalyticsEvent.IssueReportSent]: IssueReportTrackingType;

  [AnalyticsEvent.LivingPosterTilt]: { outcome: LivingPosterTiltOutcome };
  [AnalyticsEvent.LivingPosterDrag]: never;

  [AnalyticsEvent.SocialSend]: {
    source: string;
    type: string;
    outcome: 'sent' | 'partial' | 'rejected' | 'limit' | 'error';
    totalItems: number;
    successCount: number;
  };
  [AnalyticsEvent.SocialView]: {
    view: 'friends' | 'titles' | 'watch-with';
  };
  [AnalyticsEvent.WatchWithOpen]: {
    source: 'social' | 'thread' | 'profile';
  };
  [AnalyticsEvent.WatchWithFind]: { friends: string };
  [AnalyticsEvent.WatchWithResult]: { position: string; type: MediaType };

  [AnalyticsEvent.FollowPerson]: {
    action: 'follow' | 'unfollow';
    source: string;
  };
  [AnalyticsEvent.HidePerson]: { action: 'hide' | 'undo'; source: string };
};
