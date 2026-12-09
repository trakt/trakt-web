<script lang="ts">
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import LockIcon from "$lib/components/icons/LockIcon.svelte";
  import { TagIntlProvider } from "$lib/components/media/tags/TagIntlProvider";
  import TabView from "$lib/components/tabs/TabView.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { seasonLabel } from "$lib/utils/intl/seasonLabel.ts";
  import { fromRune } from "$lib/utils/store/fromRune.svelte.ts";
  import { onMount } from "svelte";
  import RecapDrawerShell from "../_internal/RecapDrawerShell.svelte";
  import RecapSkeleton from "./_internal/RecapSkeleton.svelte";
  import RecapSpoilerGuard from "./_internal/RecapSpoilerGuard.svelte";
  import RecapStory from "./_internal/RecapStory.svelte";
  import RecapStoryLocked from "./_internal/RecapStoryLocked.svelte";
  import RecapStoryProgress from "./_internal/RecapStoryProgress.svelte";
  import RecapTab from "./_internal/RecapTab.svelte";
  import { toStoryProgress } from "./_internal/toStoryProgress.ts";
  import { toReadingTimeLabel } from "../_internal/toReadingTimeLabel.ts";
  import { useDrawerTab } from "../_internal/useDrawerTab.svelte.ts";
  import { useCaughtUpSeason } from "./useCaughtUpSeason.ts";
  import { useRecapSpoilerGuard } from "./useRecapSpoilerGuard.ts";
  import { useSeasonRecap } from "./useSeasonRecap.ts";
  import { useShowRecapStory } from "./useShowRecapStory.ts";
  import type { SeasonRecapDrawerHostProps } from "./SeasonRecapDrawerHostProps.ts";

  const RECAP_TAB = "recap" as const;
  const STORY_TAB = "story" as const;

  const { show, seasons, onClose }: SeasonRecapDrawerHostProps = $props();

  const { track: trackOpen } = useTrack(AnalyticsEvent.RecapOpen);
  const { track: trackTab } = useTrack(AnalyticsEvent.RecapTab);
  const { track: trackReveal } = useTrack(AnalyticsEvent.RecapReveal);

  onMount(() => trackOpen());

  function onReveal() {
    isRevealed = true;
    trackReveal();
  }

  function toTab(value: string | null) {
    return value === STORY_TAB ? STORY_TAB : RECAP_TAB;
  }

  const drawerTab = useDrawerTab({
    parse: toTab,
    onChange: (tab) => trackTab({ tab }),
  });

  const caughtUpSeason = useCaughtUpSeason(
    fromRune(() => ({ showId: show.id, seasons })),
  );
  const season = $derived($caughtUpSeason ?? 0);

  const { recap, isVip: isVipStore } = useSeasonRecap(
    fromRune(() => ({ slug: show.slug, season, enabled: season > 0 })),
  );
  const isVip = $derived($isVipStore);
  const { story } = useShowRecapStory(
    fromRune(() => ({
      slug: show.slug,
      through: season,
      enabled: season > 0 && $recap?.hasStory === true,
    })),
  );

  const seasonEntry = $derived(seasons.find(({ number }) => number === season));
  const guard = $derived(
    seasonEntry ? useRecapSpoilerGuard({ show, season: seasonEntry }) : undefined,
  );
  const isSpoilerHidden = $derived(guard?.isSpoilerHidden);
  const watched = $derived(guard?.watched);

  let isRevealed = $state(false);

  const isGuarded = $derived($isSpoilerHidden !== false && !isRevealed);
  const spoilerMessage = $derived(
    ($watched ?? 0) > 0
      ? m.text_recap_spoiler_partial({
          watched: $watched ?? 0,
          total: seasonEntry?.episodes.aired ?? 0,
          number: season,
        })
      : m.text_recap_spoiler_unwatched({ number: season }),
  );

  const hasStoryTab = $derived(
    isVip && $recap?.hasStory === true && $story !== null,
  );
  const hasTabs = $derived(!isVip || hasStoryTab);
  const isLoading = $derived($recap === undefined);
  const expectsTabs = $derived(
    !isVip || $recap === undefined || $recap?.hasStory === true,
  );
  const progress = $derived(
    toStoryProgress({
      seasons,
      covered: seasons
        .map(({ number }) => number)
        .filter((number) => number > 0 && number <= season),
    }),
  );
  const shownTab = $derived(
    drawerTab.activeTab === STORY_TAB && hasTabs ? STORY_TAB : RECAP_TAB,
  );

  const duration = $derived(
    $recap
      ? toReadingTimeLabel([
          $recap.summary,
          ...$recap.keyPoints,
          ...$recap.lines.map(({ text }) => text),
        ])
      : undefined,
  );
</script>

{#snippet recapView()}
  <div class="recap-panel">
    {#if $recap}
      <RecapTab recap={$recap} />
    {/if}
  </div>
{/snippet}

{#snippet storyView()}
  <div class="recap-panel">
    {#if !isVip}
      <RecapStoryLocked />
    {:else if $story}
      <RecapStory story={$story} {seasons} />
    {:else}
      <RecapSkeleton />
    {/if}
  </div>
{/snippet}

{#snippet lockedIcon()}
  <LockIcon />
{/snippet}

<!-- No block around the drawer: one created inside a block that is itself
     just mounting skips its slide. A season without a recap says so inside. -->
  <RecapDrawerShell
    {onClose}
    {isVip}
    image={show.cover.url.medium}
    heading={m.header_season_recap({ title: show.title })}
    label={m.text_recap_meta_pair({
      first: seasonLabel(season),
      second: TagIntlProvider.toEpisodeCount(
        seasonEntry?.episodes.count ?? 0,
      ),
    })}
    {duration}
  >
    {#if $recap === null || season <= 0}
      <p class="recap-unavailable secondary">{m.text_recap_unavailable()}</p>
    {:else}
      {#if duration}
        <RecapStoryProgress {progress} {duration} />
      {/if}

      <RecapSpoilerGuard
        {isGuarded}
        message={spoilerMessage}
        {onReveal}
      >
        {#if isLoading}
          <RecapSkeleton hasTabs={expectsTabs} />
        {:else if hasTabs}
          <div class="recap-tabs">
            <TabView
              value={shownTab}
              onChange={drawerTab.onTabChange}
              tabs={[
                { value: RECAP_TAB, label: m.tab_text_season_recap(), content: recapView },
                {
                  value: STORY_TAB,
                  label: m.tab_text_recap_story(),
                  content: storyView,
                  icon: isVip ? undefined : lockedIcon,
                },
              ]}
            />
          </div>
        {:else}
          {@render recapView()}
        {/if}
      </RecapSpoilerGuard>
    {/if}
  </RecapDrawerShell>

<style lang="scss">
  .recap-unavailable {
    margin: 0;
    padding-block: var(--ni-32);
    text-align: center;
  }

  .recap-tabs :global(.recap-panel) {
    margin-inline: calc(-1 * var(--ni-8));
  }
</style>
