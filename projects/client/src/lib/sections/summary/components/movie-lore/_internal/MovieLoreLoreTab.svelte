<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import type { MovieEntry } from "$lib/requests/models/MovieEntry.ts";
  import type { MovieLore } from "$lib/requests/models/MovieLore.ts";
  import type { ShowEntry } from "$lib/requests/models/ShowEntry.ts";
  import RecapKeyMoments from "../../recap/_internal/RecapKeyMoments.svelte";
  import RecapSource from "../../recap/_internal/RecapSource.svelte";
  import MovieLorePreviously from "./MovieLorePreviously.svelte";

  const {
    lore,
    media,
    mustWatchIds,
    watchedIds,
    mustWatchShowIds,
    watchedShowIds,
    onReveal,
  }: {
    lore: MovieLore;
    media: Pick<MovieEntry | ShowEntry, "id" | "title" | "type">;
    mustWatchIds: ReadonlySet<number>;
    watchedIds: ReadonlySet<number>;
    mustWatchShowIds: ReadonlySet<number>;
    watchedShowIds: ReadonlySet<number>;
    onReveal: () => void;
  } = $props();

  const hasPreviously = $derived(
    lore.previously.length > 0 || lore.previouslyShows.length > 0,
  );

  const isEmpty = $derived(lore.lore.length === 0 && !hasPreviously);
</script>

<div class="trakt-movie-lore-lore-tab">
  {#if isEmpty}
    <p class="secondary">{media.type === "movie"
        ? m.text_movie_lore_empty()
        : m.text_show_lore_empty()}</p>
  {/if}

  {#if lore.lore.length > 0}
    <RecapKeyMoments
      heading={m.header_movie_lore_world()}
      points={lore.lore}
    />
  {/if}

  {#if hasPreviously}
    <MovieLorePreviously
      previously={lore.previously}
      previouslyShows={lore.previouslyShows}
      {media}
      {mustWatchIds}
      {watchedIds}
      {mustWatchShowIds}
      {watchedShowIds}
      {onReveal}
    />
  {/if}

  {#if lore.attribution}
    <RecapSource attribution={lore.attribution} />
  {/if}
</div>

<style lang="scss">
  .trakt-movie-lore-lore-tab {
    display: flex;
    flex-direction: column;
    gap: var(--ni-28);
  }
</style>
