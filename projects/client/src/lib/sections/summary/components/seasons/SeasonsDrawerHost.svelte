<script lang="ts">
  import { page } from "$app/state";
  import Drawer from "$lib/components/drawer/Drawer.svelte";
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

<Drawer
  {onClose}
  {badge}
  onOpened={() => (isOpen = true)}
  title={m.list_title_seasons()}
  size="tall"
>
  {#if isOpen}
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
</Drawer>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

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

    @include for-mobile {
      --column-count: 3;
      --container-width: calc(
        100dvw - 2 * var(--drawer-padding) - var(--list-gap)
      );
    }
  }
</style>
