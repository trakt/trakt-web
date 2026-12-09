<script lang="ts">
  import { page } from "$app/state";
  import StageDrawer from "$lib/components/drawer/StageDrawer.svelte";
  import { useIsStageSheet } from "$lib/components/drawer/useIsStageSheet.ts";
  import SectionList from "$lib/components/lists/section-list/SectionList.svelte";
  import TabView from "$lib/components/tabs/TabView.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { Season } from "$lib/requests/models/Season";
  import type { ShowEntry } from "$lib/requests/models/ShowEntry.ts";
  import SeasonDropdown from "$lib/sections/lists/season/SeasonDropdown.svelte";
  import { EPISODE_PARAM } from "$lib/sections/summary/constants.ts";
  import { summaryDrawerNavigation } from "$lib/sections/summary/summaryDrawerNavigation.ts";
  import { hasSeasonTitles } from "$lib/utils/media/hasSeasonTitles.ts";
  import { fade } from "svelte/transition";
  import { useIsRevampedSummaryHeader } from "../media/header/useIsRevampedSummaryHeader.ts";
  import { hasSeasonPills } from "./_internal/hasSeasonPills.ts";
  import SeasonPills from "$lib/sections/lists/season/SeasonPills.svelte";
  import ReviewsTab from "../_internal/ReviewsTab.svelte";
  import SeasonDrawerItem from "./_internal/SeasonDrawerItem.svelte";
  import SeasonProgressBand from "./_internal/SeasonProgressBand.svelte";
  import SeasonsStageList from "./_internal/SeasonsStageList.svelte";
  import SeasonStageChip from "./_internal/SeasonStageChip.svelte";
  import SeasonEpisodesTab from "./SeasonEpisodesTab.svelte";
  import SeasonOverviewTab from "./_internal/SeasonOverviewTab.svelte";

  const {
    onClose,
    show,
    seasons,
    currentSeason,
  }: {
    show: ShowEntry;
    seasons: Season[];
    currentSeason: number;
    onClose: () => void;
  } = $props();

  const isStageSheet = useIsStageSheet();

  let isOpen = $state(false);
  let activeTab = $state("episodes");

  /* Opened from a rail edge badge, the link names the episode the rail cut
     off at, and the list scrolls itself there. */
  const { sourceEpisode } = $derived(
    summaryDrawerNavigation(page.url.searchParams),
  );

  const currentSeasonData = $derived(
    seasons.find((s) => s.number === currentSeason),
  );

  const hasTitles = $derived(hasSeasonTitles(seasons));

  // A short run of seasons sits as pills beside the title, each a tap away,
  // instead of a menu for two; the title already says Seasons.
  const isRevampedHeader = useIsRevampedSummaryHeader();
  const showsSeasonPills = $derived(
    $isRevampedHeader && seasons.length > 1 && hasSeasonPills(seasons),
  );

  // The episode drawer reads Info, Reviews, Episodes; under the gate the
  // seasons drawer follows the same order so the two toggles read alike.
  const overviewTab = $derived({
    value: "overview",
    label: m.tab_text_seasons_info(),
    content: overviewContent,
    keepMounted: true,
  });
  const reviewsTab = $derived({
    value: "reviews",
    label: m.tab_text_seasons_reviews(),
    content: reviewsContent,
  });
  const episodesTab = $derived({
    value: "episodes",
    label: m.tab_text_seasons_episodes(),
    count: $isRevampedHeader ? currentSeasonData?.episodes.count : undefined,
    content: episodesContent,
  });

  const tabList = $derived(
    $isRevampedHeader
      ? [overviewTab, reviewsTab, episodesTab]
      : [episodesTab, overviewTab, reviewsTab],
  );

  const hasSeasonList = $derived(seasons.length > 1);
  const airedCount = $derived(currentSeasonData?.episodes.aired ?? 0);

  const buildSeasonLink = (seasonNumber: number) => {
    const url = new URL(page.url);
    url.searchParams.set("season", String(seasonNumber));
    // The episode target belongs to the season the badge opened.
    url.searchParams.delete(EPISODE_PARAM);
    return url.toString();
  };
</script>

{#snippet badge()}
  {#if showsSeasonPills}
    <SeasonPills
      showSlug={show.slug}
      {seasons}
      {currentSeason}
      urlBuilder={buildSeasonLink}
    />
  {:else}
    <SeasonDropdown
      showSlug={show.slug}
      {seasons}
      {currentSeason}
      urlBuilder={buildSeasonLink}
      variant="pill"
    />
  {/if}
{/snippet}

{#snippet episodesContent()}
  <SeasonEpisodesTab
    {show}
    {seasons}
    {currentSeason}
    scrollToEpisode={sourceEpisode}
    hasProgress={!$isStageSheet}
  />
{/snippet}

{#snippet overviewContent()}
  {#if currentSeasonData}
    <SeasonOverviewTab {show} season={currentSeasonData} />
  {/if}
{/snippet}

{#snippet reviewsContent()}
  {#if currentSeasonData}
    <ReviewsTab
      {show}
      remountKey={currentSeason}
      target={{
        type: "season",
        season: currentSeason,
        id: currentSeasonData.id,
        episodeCount: currentSeasonData.episodes.count,
      }}
    />
  {/if}
{/snippet}

{#snippet pinnedTabs()}
  <TabView
    value={activeTab}
    onChange={(value) => (activeTab = value)}
    tabs={tabList.map((tab) => ({
      value: tab.value,
      label: tab.label,
      count: tab === episodesTab ? episodesTab.count : undefined,
    }))}
  />
{/snippet}

{#snippet seasonChip()}
  <SeasonStageChip {show} {currentSeason} {airedCount} />
{/snippet}

{#snippet stageBody()}
  <div class="seasons-stage" data-has-list={hasSeasonList}>
    {#if hasSeasonList}
      <aside class="seasons-stage-aside">
        <SeasonsStageList
          {show}
          {seasons}
          {currentSeason}
          urlBuilder={buildSeasonLink}
        />
      </aside>
    {/if}

    <div class="seasons-stage-main">
      <SeasonProgressBand {show} {currentSeason} {airedCount} />
      <div
        role="tabpanel"
        data-stage-swap
        aria-label={tabList.find((tab) => tab.value === activeTab)?.label}
      >
        {@render tabList.find((tab) => tab.value === activeTab)?.content?.()}
      </div>
    </div>
  </div>
{/snippet}

<StageDrawer
  {onClose}
  badge={$isStageSheet ? undefined : badge}
  onOpened={() => (isOpen = true)}
  title={$isStageSheet && !hasSeasonList
    ? m.tab_text_seasons_episodes()
    : m.list_title_seasons()}
  count={$isStageSheet && !hasSeasonList
    ? currentSeasonData?.episodes.count
    : undefined}
  size="tall"
  hero={{ src: show.cover.url.medium, alt: show.title }}
  heading={show.title}
  pinned={$isStageSheet ? pinnedTabs : undefined}
  chip={seasonChip}
  scrollResetKey={activeTab}
>
  {#if isOpen && $isStageSheet}
    {@render stageBody()}
  {:else if isOpen}
    <div
      class="seasons-drawer-content"
      class:is-revamped={$isRevampedHeader}
      transition:fade={{ duration: 150 }}
    >
      {#if seasons.length > 1}
        <div class="seasons-section" class:has-season-titles={hasTitles}>
          <SectionList
            id={{
              scope: "season-poster-list",
              key: show.slug,
            }}
            items={seasons}
            title={null}
            variant="inline"
          >
            {#snippet item(season)}
              <SeasonDrawerItem
                {show}
                {season}
                isCurrentSeason={season.number === currentSeason}
                urlBuilder={() => buildSeasonLink(season.number)}
              />
            {/snippet}
          </SectionList>
        </div>
      {/if}

      <TabView
        value={activeTab}
        onChange={(value) => (activeTab = value)}
        tabs={tabList}
      />
    </div>
  {/if}
</StageDrawer>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .seasons-stage {
    display: grid;
    grid-template-columns: minmax(0, 1fr);

    &[data-has-list="true"] {
      grid-template-columns: var(--ni-272) minmax(0, 1fr);
      column-gap: var(--ni-32);
      align-items: start;
    }

    :global(.trakt-list-item-container) {
      padding-inline: 0;
    }

    :global(.trakt-grid-list-container) {
      overflow-x: visible;
    }
  }

  .seasons-stage-aside {
    position: sticky;
    inset-block-start: var(--stage-sheet-sticky-offset, 7.5rem);
    max-block-size: calc(
      var(--stage-sheet-frame-max, 47.5rem) -
        var(--stage-sheet-sticky-offset, 7.5rem) - var(--ni-48)
    );
    overflow-y: auto;
    scrollbar-width: thin;
  }

  .seasons-stage-main {
    container-type: inline-size;
    container-name: stage-main;

    display: flex;
    flex-direction: column;
    gap: var(--ni-24);
    min-inline-size: 0;
  }

  .seasons-drawer-content {
    display: flex;
    flex-direction: column;
    gap: var(--gap-l);

    padding-bottom: var(--ni-8);

    &.is-revamped :global(.trakt-tabs-root) {
      gap: var(--gap-l);
    }

    :global(.trakt-list-item-container) {
      padding-inline: 0;
    }

    :global(.trakt-grid-list-container) {
      overflow-x: visible;
    }
  }

  .seasons-section {
    --column-count: 4;
    --season-card-footer-height: var(--height-card-footer-sm);

    &.has-season-titles {
      --season-card-footer-height: var(--height-card-footer);
    }

    --container-width: calc(
      var(--drawer-size) - 2 * var(--drawer-padding) - var(--list-gap)
    );
    --width-override-card: calc(
      (var(--container-width) - (var(--column-count) - 1) * var(--list-gap)) /
        var(--column-count)
    );
    --height-override-card-cover: calc(var(--width-override-card) * 1.5);
    --height-override-card: calc(
      var(--height-override-card-cover) + var(--season-card-footer-height)
    );

    --height-list: calc(
      var(--height-override-card) + var(--layout-scrollbar-width)
    );

    @container stage-sheet (width > 0) {
      --column-count: 7;
      --container-width: 100cqw;
    }

    @include for-mobile {
      --column-count: 3;
      --container-width: calc(
        100dvw - 2 * var(--drawer-padding) - var(--list-gap)
      );
    }
  }
</style>
