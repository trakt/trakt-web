<script lang="ts">
  import ListMetaInfo from "$lib/sections/components/ListMetaInfo.svelte";
  import GridList from "$lib/components/lists/grid-list/GridList.svelte";
  import { useUser } from "$lib/features/auth/stores/useUser";
  import * as m from "$lib/features/i18n/messages.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import type { Season } from "$lib/requests/models/Season";
  import type { ShowEntry } from "$lib/requests/models/ShowEntry.ts";
  import SeasonDropdown from "$lib/sections/lists/season/SeasonDropdown.svelte";
  import SeasonEpisodeItem from "$lib/sections/lists/season/_internal/SeasonEpisodeItem.svelte";
  import { useShowWatchedEpisodes } from "$lib/sections/lists/season/_internal/useShowWatchedEpisodes";
  import { useSeasonEpisodes } from "$lib/sections/lists/stores/useSeasonEpisodes";
  import SeasonProgressCard from "$lib/sections/summary/components/seasons/SeasonProgressCard.svelte";
  import { summaryDrawerNavigation } from "$lib/sections/summary/summaryDrawerNavigation.ts";
  import { countWatchedEpisodes } from "$lib/utils/media/countWatchedEpisodes";
  import { sumRemainingRuntime } from "$lib/utils/media/sumRemainingRuntime.ts";
  import DrawerTabTitle from "$lib/sections/summary/components/_internal/DrawerTabTitle.svelte";
  import { useIsRevampedSummaryHeader } from "../media/header/useIsRevampedSummaryHeader.ts";
  import SeasonEpisodesSkeleton from "./_internal/SeasonEpisodesSkeleton.svelte";
  import SeasonPickerRow from "./_internal/SeasonPickerRow.svelte";
  import SeasonProgressBar from "./_internal/SeasonProgressBar.svelte";

  const {
    show,
    seasons,
    currentSeason,
    currentEpisode,
    scrollToEpisode,
    showSeasonSelector = false,
    hasProgress = true,
  }: {
    show: ShowEntry;
    seasons: Season[];
    currentSeason: number;
    currentEpisode?: number;
    scrollToEpisode?: number;
    showSeasonSelector?: boolean;
    hasProgress?: boolean;
  } = $props();

  const { buildEpisodeDrawerLink } = summaryDrawerNavigation();

  // The redesign: seasons as pills beside a caps label, progress as a row of
  // episode ticks. Everyone else keeps the menu and the progress card.
  const isRevampedHeader = useIsRevampedSummaryHeader();

  // Selecting a season jumps to its first episode, keeping the episode drawer
  // open while the list and progress card follow along.
  const buildSeasonLink = (seasonNumber: number) =>
    buildEpisodeDrawerLink({ season: seasonNumber, episode: 1 }).href;

  const { list: episodes, isLoading } = $derived(
    useSeasonEpisodes(show.slug, currentSeason),
  );

  const { watchedBySeason, isLoading: isWatchedLoading } = $derived(
    useShowWatchedEpisodes({ showId: show.id }),
  );

  const { history } = useUser();

  const showProgress = $derived($history?.shows.get(show.id));
  const watchedEpisodeCount = $derived(
    countWatchedEpisodes(showProgress?.playsPerSeason ?? new Map()),
  );
  const hasUnseenEpisodes = $derived(watchedEpisodeCount < show.episode.count);

  const previousSeasons = $derived(
    seasons.filter((s) => s.number > 0 && s.number < currentSeason),
  );

  const currentSeasonData = $derived(
    seasons.find((s) => s.number === currentSeason),
  );
  const currentSeasonWatchedNumbers = $derived(
    $watchedBySeason?.get(currentSeason) ?? new Set<number>(),
  );
  const currentSeasonWatched = $derived(currentSeasonWatchedNumbers.size);
  const currentSeasonMinutesLeft = $derived(
    sumRemainingRuntime({
      episodes: $episodes,
      airedCount: currentSeasonData?.episodes.aired ?? 0,
      watchedEpisodeNumbers: currentSeasonWatchedNumbers,
    }),
  );
</script>

<div class="season-episodes-tab">
  {#if showSeasonSelector || hasProgress}
  <div class="season-episodes-tab-section">
    {#if showSeasonSelector && $isRevampedHeader}
      <SeasonPickerRow
        {show}
        {seasons}
        {currentSeason}
        urlBuilder={buildSeasonLink}
      />
    {:else if showSeasonSelector}
      <DrawerTabTitle title={m.list_title_seasons()}>
        {#snippet actions()}
          <SeasonDropdown
            showSlug={show.slug}
            {seasons}
            {currentSeason}
            urlBuilder={buildSeasonLink}
          />
        {/snippet}
      </DrawerTabTitle>
    {/if}

    <RenderFor audience="authenticated">
      {#if hasProgress && currentSeasonData && currentSeasonData.episodes.count > 0}
        {#if $isRevampedHeader}
          <SeasonProgressBar
            seasonNumber={currentSeason}
            episodes={$episodes}
            airedCount={currentSeasonData.episodes.aired}
            watchedEpisodeNumbers={currentSeasonWatchedNumbers}
            loading={$isWatchedLoading || $isLoading}
          />
        {:else}
          <SeasonProgressCard
            seasonNumber={currentSeason}
            watched={currentSeasonWatched}
            total={currentSeasonData.episodes.aired}
            minutesLeft={currentSeasonMinutesLeft}
            loading={$isWatchedLoading}
          />
        {/if}
      {/if}
    </RenderFor>
  </div>
  {/if}

  <div class="season-episodes-tab-section">
    <DrawerTabTitle title={m.tab_text_seasons_episodes()}>
      {#snippet metaInfo()}
        {#if !$isLoading}
          <ListMetaInfo
            text={m.tag_text_number_of_episodes({ count: $episodes.length })}
          />
        {/if}
      {/snippet}
    </DrawerTabTitle>

    {#if $isLoading}
      <SeasonEpisodesSkeleton count={currentSeasonData?.episodes.count ?? 0} />
    {:else}
      <GridList
        id={`season-episodes-${show.slug}-${currentSeason}`}
        items={$episodes}
        --width-item="var(--width-summary-card)"
      >
        {#snippet item(episode)}
          <SeasonEpisodeItem
            {show}
            {episode}
            {previousSeasons}
            {hasUnseenEpisodes}
            currentSeasonEpisodes={$episodes}
            watchedBySeason={$watchedBySeason}
            isWatchedLoading={$isWatchedLoading}
            isCurrentEpisode={episode.number === currentEpisode}
            isScrollTarget={episode.number ===
              (scrollToEpisode ?? currentEpisode)}
            urlOverride={buildEpisodeDrawerLink({
              season: episode.season,
              episode: episode.number,
            })}
            style="minimal"
            scrollAxis="block"
            source="seasons-drawer"
          />
        {/snippet}
      </GridList>
    {/if}
  </div>
</div>

<style lang="scss">
  .season-episodes-tab {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xl);

    .season-episodes-tab-section {
      display: flex;
      flex-direction: column;
      gap: var(--gap-s);
    }

    :global(.trakt-season-episode-item) {
      min-width: 0;
    }

    :global(.trakt-list-items) {
      grid-template-columns: 1fr;
      grid-row-gap: var(--gap-s);
    }

    @container stage-main (min-width: 40rem) {
      :global(.trakt-list-items) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        grid-column-gap: var(--gap-l);
      }
    }

    :global(.trakt-summary-card-minimal) {
      --poster-aspect-ratio: 1.778;
    }
  }
</style>
