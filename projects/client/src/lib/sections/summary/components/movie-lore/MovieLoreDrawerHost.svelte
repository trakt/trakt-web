<script lang="ts">
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { MovieEntry } from "$lib/requests/models/MovieEntry.ts";
  import type { ShowEntry } from "$lib/requests/models/ShowEntry.ts";
  import { fromRune } from "$lib/utils/store/fromRune.svelte.ts";
  import { onMount } from "svelte";
  import RecapDrawerShell from "../_internal/RecapDrawerShell.svelte";
  import { toReadingTimeLabel } from "../_internal/toReadingTimeLabel.ts";
  import { useDrawerTab } from "../_internal/useDrawerTab.svelte.ts";
  import MovieLoreBody from "./_internal/MovieLoreBody.svelte";
  import MovieLoreSkeleton from "./_internal/MovieLoreSkeleton.svelte";
  import { MovieLoreTabs } from "./_internal/MovieLoreTabs.ts";
  import { toLoreHeroLabel } from "./_internal/toLoreHeroLabel.ts";
  import { toLoreShowKey } from "./_internal/toLoreShowKey.ts";
  import { toLoreCopy } from "./toLoreCopy.ts";
  import { useMediaLore } from "./useMediaLore.ts";

  const { media, onClose }: {
    media: MovieEntry | ShowEntry;
    onClose: () => void;
  } = $props();

  const isMovie = $derived(media.type === "movie");

  const { track: trackMovieOpen } = useTrack(AnalyticsEvent.MovieLoreOpen);
  const { track: trackMovieTab } = useTrack(AnalyticsEvent.MovieLoreTab);
  const { track: trackMovieReveal } = useTrack(AnalyticsEvent.MovieLoreReveal);
  const { track: trackShowOpen } = useTrack(AnalyticsEvent.ShowLoreOpen);
  const { track: trackShowTab } = useTrack(AnalyticsEvent.ShowLoreTab);
  const { track: trackShowReveal } = useTrack(AnalyticsEvent.ShowLoreReveal);

  onMount(() => (isMovie ? trackMovieOpen() : trackShowOpen()));

  function toTab(value: string | null) {
    return value === MovieLoreTabs.Lore
      ? MovieLoreTabs.Lore
      : MovieLoreTabs.Setup;
  }

  const drawerTab = useDrawerTab({
    parse: toTab,
    onChange: (tab) => (isMovie ? trackMovieTab : trackShowTab)({ tab }),
  });

  const { lore, isVip: isVipStore } = useMediaLore(
    fromRune(() => ({ slug: media.slug, type: media.type })),
  );
  const isVip = $derived($isVipStore);

  const duration = $derived(
    $lore
      ? toReadingTimeLabel([
          ...$lore.setup,
          $lore.watchFirst?.note ?? "",
          ...$lore.lore,
          ...$lore.previously.map(({ summary }) => summary),
          ...$lore.previouslyShows.map(({ summary }) => summary),
        ])
      : undefined,
  );
</script>

{#if $lore !== null}
  <RecapDrawerShell
    {onClose}
    {isVip}
    image={media.cover.url.medium}
    heading={m.header_movie_lore({ title: media.title })}
    label={$lore ? toLoreHeroLabel($lore) : undefined}
    note={toLoreCopy(media.type).noSpoilers()}
    {duration}
  >
    {#if $lore}
      {#key toLoreShowKey($lore)}
        <MovieLoreBody
          lore={$lore}
          {media}
          {isVip}
          activeTab={drawerTab.activeTab}
          onTabChange={drawerTab.onTabChange}
          onReveal={() => (isMovie ? trackMovieReveal() : trackShowReveal())}
        />
      {/key}
    {:else}
      <MovieLoreSkeleton />
    {/if}
  </RecapDrawerShell>
{/if}
