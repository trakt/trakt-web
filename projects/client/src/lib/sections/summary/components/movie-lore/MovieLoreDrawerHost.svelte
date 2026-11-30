<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import Drawer from "$lib/components/drawer/Drawer.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { MovieEntry } from "$lib/requests/models/MovieEntry.ts";
  import type { ShowEntry } from "$lib/requests/models/ShowEntry.ts";
  import { TAB_PARAM } from "$lib/sections/summary/constants.ts";
  import { fromRune } from "$lib/utils/store/fromRune.svelte.ts";
  import { onMount } from "svelte";
  import RecapHero from "../_internal/RecapHero.svelte";
  import { toReadingTimeLabel } from "../_internal/toReadingTimeLabel.ts";
  import MovieLoreBody from "./_internal/MovieLoreBody.svelte";
  import MovieLoreSkeleton from "./_internal/MovieLoreSkeleton.svelte";
  import { MovieLoreTabs } from "./_internal/MovieLoreTabs.ts";
  import { toLoreHeroLabel } from "./_internal/toLoreHeroLabel.ts";
  import { toLoreShowKey } from "./_internal/toLoreShowKey.ts";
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

  function onTabChange(value: string) {
    const tab = toTab(value);
    activeTab = tab;
    (isMovie ? trackMovieTab : trackShowTab)({ tab });

    const url = new URL(page.url);
    url.searchParams.set(TAB_PARAM, tab);
    // eslint-disable-next-line svelte/no-navigation-without-resolve -- same page URL, only the tab param changes
    goto(url, { replaceState: true, noScroll: true, keepFocus: true });
  }

  const { lore, isVip: isVipStore } = useMediaLore(
    fromRune(() => ({ slug: media.slug, type: media.type })),
  );
  const isVip = $derived($isVipStore);

  let activeTab = $state(toTab(page.url.searchParams.get(TAB_PARAM)));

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
  <Drawer
    {onClose}
    variant={isVip ? "vip" : "default"}
    headerVariant="overlay"
    headerSurface="none"
    size="large"
  >
    <div
      class="trakt-movie-lore"
      data-audience={isVip ? "vip" : "standard"}
    >
      <RecapHero
        image={media.cover.url.medium}
        heading={m.header_movie_lore({ title: media.title })}
        label={$lore ? toLoreHeroLabel($lore) : undefined}
        note={isMovie
          ? m.text_movie_lore_no_spoilers()
          : m.text_show_lore_no_spoilers()}
        {duration}
      />

      <div class="lore-body">
        {#if $lore}
          {#key toLoreShowKey($lore)}
            <MovieLoreBody
              lore={$lore}
              {media}
              {isVip}
              {activeTab}
              {onTabChange}
              onReveal={() => (isMovie ? trackMovieReveal() : trackShowReveal())}
            />
          {/key}
        {:else}
          <MovieLoreSkeleton />
        {/if}
      </div>
    </div>
  </Drawer>
{/if}

<style lang="scss">
  .trakt-movie-lore {
    --recap-card-background: linear-gradient(
      135deg,
      color-mix(in srgb, var(--color-text-primary) 6%, var(--color-card-background)),
      color-mix(in srgb, var(--color-text-primary) 2%, var(--color-card-background))
    );
    --recap-card-ring: color-mix(
      in srgb,
      var(--color-text-primary) 8%,
      transparent
    );

    display: flex;
    flex-direction: column;

    &[data-audience="vip"] {
      --recap-card-background: var(--background-vip-card);
      --recap-card-ring: color-mix(
        in srgb,
        var(--color-vip-border-accent) 22%,
        transparent
      );
    }

    .lore-body {
      display: flex;
      flex-direction: column;
      gap: var(--gap-l);
      padding-block: var(--gap-m) var(--gap-xl);
    }
  }
</style>
