<script lang="ts">
  import { fromRune } from "$lib/utils/store/fromRune.svelte.ts";
  import { page } from "$app/state";
  import FadeInDrawer from "$lib/components/drawer/FadeInDrawer.svelte";
  import TabView from "$lib/components/tabs/TabView.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import { useAuth } from "$lib/features/auth/stores/useAuth";
  import { useUser } from "$lib/features/auth/stores/useUser";
  import { TAB_PARAM } from "$lib/sections/summary/constants.ts";
  import { toSummarySentiment } from "../header-kit/toSummarySentiment.ts";
  import { useIsRevampedSummaryHeader } from "../media/header/useIsRevampedSummaryHeader.ts";
  import RealityCheckTab from "../reality-check/RealityCheckTab.svelte";
  import { useDrawerTab } from "../_internal/useDrawerTab.svelte.ts";
  import type { InsightsTab } from "./models/InsightsTab.ts";
  import InsightsTabHeader from "./_internal/InsightsTabHeader.svelte";
  import SentimentBands from "./_internal/SentimentBands.svelte";
  import { toSentimentTabHeader } from "./_internal/toInsightsTabHeader.ts";
  import MatchTab from "./_internal/MatchTab.svelte";
  import SentimentContent from "./_internal/SentimentContent.svelte";
  import SentimentContentSkeleton from "./_internal/SentimentContentSkeleton.svelte";
  import SentimentUpsell from "./_internal/SentimentUpsell.svelte";
  import { useMatch } from "./useMatch.ts";
  import type { SentimentDrawerProps } from "./SentimentDrawerProps.ts";

  const REALITY_CHECK_TAB: InsightsTab = "reality-check";
  const SENTIMENT_TAB: InsightsTab = "sentiment";
  const MATCH_TAB: InsightsTab = "match";

  const {
    onClose,
    sentiment,
    realityCheck,
    source,
    media,
  }: SentimentDrawerProps = $props();

  /* Behind the revamped headers, the drawer speaks their language too. */
  const isRevampedHeader = useIsRevampedSummaryHeader();

  const { match, kind, reasons, taste, isLoading: isMatchLoading } = useMatch(fromRune(() => ({ type: media.type, id: media.id })));

  const { track: trackOpen } = useTrack(AnalyticsEvent.InsightsOpen);
  const { track: trackTab } = useTrack(AnalyticsEvent.InsightsTab);

  function isKnownTab(value: string | null) {
    return (
      value === MATCH_TAB ||
      value === SENTIMENT_TAB ||
      value === REALITY_CHECK_TAB
    );
  }

  function toTab(value: string | null): InsightsTab {
    if (value === SENTIMENT_TAB || value === MATCH_TAB) return value;
    return REALITY_CHECK_TAB;
  }

  let hasPickedTab = $state(false);

  const drawerTab = useDrawerTab({
    parse: toTab,
    onChange: (tab) => {
      hasPickedTab = true;
      trackTab({ tab });
    },
  });

  /* The Insights column's order: match, sentiment, reality check. */
  const tabs = $derived(
    [
      $match !== null && {
        value: MATCH_TAB,
        label: m.header_match(),
        content: matchView,
      },
      sentiment !== null && {
        value: SENTIMENT_TAB,
        label: m.header_community_sentiment(),
        content: sentimentView,
      },
      realityCheck !== null && {
        value: REALITY_CHECK_TAB,
        label: m.header_reality_check(),
        content: realityCheckView,
      },
    ].filter((tab) => tab !== false),
  );

  const hasTabs = $derived(tabs.length > 1);

  /* No tab in the url opens the first one, the way the column reads. */
  const requestedTab = $derived(
    hasPickedTab || isKnownTab(page.url.searchParams.get(TAB_PARAM))
      ? drawerTab.activeTab
      : null,
  );

  const shownTab = $derived(
    tabs.find((tab) => tab.value === requestedTab)?.value ??
      tabs.at(0)?.value ??
      REALITY_CHECK_TAB,
  );

  let hasTrackedOpen = false;

  $effect(() => {
    if (hasTrackedOpen) return;
    if (drawerTab.activeTab === MATCH_TAB && $isMatchLoading) return;
    hasTrackedOpen = true;
    trackOpen({ source, tab: shownTab });
  });

  const { isAuthorized } = useAuth();
  const { user } = useUser();
  const isVip = $derived($isAuthorized && Boolean($user?.isVip));

  const verdict = $derived(toSummarySentiment(sentiment));
  const sentimentHeader = $derived(
    verdict && $isRevampedHeader && isVip
      ? toSentimentTabHeader(verdict)
      : null,
  );
</script>

{#snippet sentimentView()}
  {#if sentiment !== null}
    <RenderFor audience="vip">
      {#if sentiment && $isRevampedHeader}
        {#if sentimentHeader}
          <InsightsTabHeader header={sentimentHeader} />
        {/if}
        <SentimentBands {sentiment} />
      {:else if sentiment}
        <SentimentContent {sentiment} />
      {:else}
        <SentimentContentSkeleton />
      {/if}
    </RenderFor>

    <RenderFor audience="free">
      <SentimentUpsell />
    </RenderFor>
  {/if}
{/snippet}

{#snippet realityCheckView()}
  <RealityCheckTab realityCheck={realityCheck ?? undefined} />
{/snippet}

{#snippet matchView()}
  {#if $match !== null}
    <MatchTab score={$match} kind={$kind} reasons={$reasons} taste={$taste} {media} />
  {/if}
{/snippet}

<FadeInDrawer {onClose} title={m.header_insights()} variant="vip" size="auto">
  {#if hasTabs}
    <TabView value={shownTab} onChange={drawerTab.onTabChange} {tabs} />
  {:else if shownTab === SENTIMENT_TAB}
    {@render sentimentView()}
  {:else if shownTab === MATCH_TAB}
    {@render matchView()}
  {:else}
    {@render realityCheckView()}
  {/if}
</FadeInDrawer>
