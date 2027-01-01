<script lang="ts">
  import type { MovieEntry } from "$lib/requests/models/MovieEntry.ts";
  import type { MovieLore } from "$lib/requests/models/MovieLore.ts";
  import type { ShowEntry } from "$lib/requests/models/ShowEntry.ts";
  import { untrack } from "svelte";
  import RecapSource from "../_internal/RecapSource.svelte";
  import MovieLoreLocked from "./_internal/MovieLoreLocked.svelte";
  import MovieLorePreviously from "./_internal/MovieLorePreviously.svelte";
  import MovieLoreProgress from "./_internal/MovieLoreProgress.svelte";
  import MovieLoreSetupTab from "./_internal/MovieLoreSetupTab.svelte";
  import { toLoreProgress } from "./_internal/toLoreProgress.ts";
  import { toLoreTitleState } from "./_internal/toLoreTitleState.ts";
  import { toLoreTitles } from "./_internal/toLoreTitles.ts";
  import { toLoreShows } from "./toLoreShows.ts";
  import { useWatchedMovieIds } from "./useWatchedMovieIds.ts";
  import { useWatchedShowIds } from "./useWatchedShowIds.ts";

  const {
    lore,
    media,
    onReveal,
  }: {
    lore: MovieLore;
    media: MovieEntry | ShowEntry;
    onReveal: () => void;
  } = $props();

  const watchedIdsStore = useWatchedMovieIds();
  const watchedShowIdsStore = useWatchedShowIds(
    untrack(() => toLoreShows(lore)),
  );

  const isHistoryLoading = $derived(
    $watchedIdsStore == null || $watchedShowIdsStore == null,
  );

  const titleState = $derived(
    toLoreTitleState({
      watchFirst: lore.watchFirst,
      watchedIds: $watchedIdsStore ?? new Set<number>(),
      watchedShowIds: $watchedShowIdsStore ?? new Set<number>(),
    }),
  );

  const titles = $derived(
    toLoreTitles({
      watchFirst: lore.watchFirst,
      earlier: lore.earlier,
      previouslyShows: lore.previouslyShows,
      state: titleState,
    }),
  );

  const hasProgress = $derived(
    !lore.watchFirst &&
      (lore.earlier.length > 0 || titles.mustWatchShows.length > 0),
  );

  const lockedRecaps = $derived(lore.locked?.previously ?? 0);
</script>

<div class="trakt-movie-lore-before-you-watch">
  {#if hasProgress}
    <MovieLoreProgress
      progress={toLoreProgress(titles)}
      isLoading={isHistoryLoading}
      title={media.title}
    />
  {/if}

  <MovieLoreSetupTab
    lore={{ ...lore, attribution: null }}
    {titles}
    {isHistoryLoading}
  />

  {#if lore.previously.length > 0 || lore.previouslyShows.length > 0}
    <MovieLorePreviously
      previously={lore.previously}
      previouslyShows={lore.previouslyShows}
      {media}
      {titleState}
      {onReveal}
    />
  {/if}

  {#if lockedRecaps > 0}
    <MovieLoreLocked
      locked={{ lore: 0, previously: lockedRecaps }}
      hasEarlier={lore.earlier.length > 0}
      type={media.type}
    />
  {/if}

  {#if lore.attribution}
    <RecapSource attribution={lore.attribution} />
  {/if}
</div>

<style lang="scss">
  .trakt-movie-lore-before-you-watch {
    display: flex;
    flex-direction: column;
    gap: var(--ni-28);
  }
</style>
