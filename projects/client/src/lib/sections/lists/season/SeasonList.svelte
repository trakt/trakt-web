<script lang="ts">
  import * as m from "$lib/features/i18n/messages";
  import RenderFor from "$lib/guards/RenderFor.svelte";

  import type { Season } from "$lib/requests/models/Season";
  import type { ShowEntry } from "$lib/requests/models/ShowEntry.ts";
  import { useSeasonEpisodes } from "$lib/sections/lists/stores/useSeasonEpisodes";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import { seasonLabel } from "$lib/utils/intl/seasonLabel";
  import SeasonDropdown from "./SeasonDropdown.svelte";
  import SeasonEpisodeList from "./_internal/SeasonEpisodeList.svelte";
  import SeasonPills from "./SeasonPills.svelte";
  import SeasonPosterList from "./_internal/SeasonPosterList.svelte";

  type SeasonListProps = {
    show: ShowEntry;
    seasons: Season[];
    currentSeason: number;
    currentEpisode?: number;
  };

  const { show, seasons, currentSeason, currentEpisode }: SeasonListProps =
    $props();

  const { list: episodes } = $derived(
    useSeasonEpisodes(show.slug, currentSeason),
  );

  const title = m.list_title_seasons();
  const subtitle = $derived(seasonLabel(currentSeason));
  const hasSingleSeason = $derived(seasons.length === 1);

  /*
    Up to this many, every season is a pill in plain view; past it the row
    would run on, and a menu reads better. Specials are offered as a season
    but not counted as one.
  */
  const pillLimit = 5;
  const hasPills = $derived(
    seasons.filter((s) => s.number > 0).length <= pillLimit,
  );

  const isTabletLarge = useMedia(WellKnownMediaQuery.tabletLarge);
  const isDesktop = useMedia(WellKnownMediaQuery.desktop);
  const isLargeScreen = $derived($isTabletLarge || $isDesktop);

  const previousSeasons = $derived(
    seasons.filter((s) => s.number > 0 && s.number < currentSeason),
  );

  const hasPicker = $derived(isLargeScreen && !hasSingleSeason);

  const episodeProps = $derived.by(() => {
    if (hasSingleSeason) {
      return {
        title: m.list_title_episodes(),
        count: seasons.at(0)?.episodes.count,
      };
    }
    return isLargeScreen ? { title } : {};
  });
</script>

<RenderFor audience="all" device={["mobile", "tablet-sm"]}>
  {#if seasons.length > 1}
    <SeasonPosterList
      {show}
      {seasons}
      {title}
      {subtitle}
      {currentSeason}
    />
  {/if}
</RenderFor>

{#snippet headerFilters()}
  {#if hasPills}
    <SeasonPills showSlug={show.slug} {seasons} {currentSeason} />
  {:else}
    <SeasonDropdown
      showSlug={show.slug}
      {seasons}
      {currentSeason}
      variant="pill"
    />
  {/if}
{/snippet}

<SeasonEpisodeList
  {show}
  {previousSeasons}
  episodes={$episodes}
  {currentEpisode}
  headerFilters={hasPicker ? headerFilters : undefined}
  {...episodeProps}
/>
