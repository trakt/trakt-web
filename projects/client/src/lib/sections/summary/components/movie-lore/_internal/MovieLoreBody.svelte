<script lang="ts">
  import LockIcon from "$lib/components/icons/LockIcon.svelte";
  import TabView from "$lib/components/tabs/TabView.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { untrack } from "svelte";
  import { useWatchedMovieIds } from "../useWatchedMovieIds.ts";
  import { useWatchedShowIds } from "../useWatchedShowIds.ts";
  import MovieLoreLocked from "./MovieLoreLocked.svelte";
  import MovieLoreLoreTab from "./MovieLoreLoreTab.svelte";
  import MovieLoreProgress from "./MovieLoreProgress.svelte";
  import MovieLoreSetupTab from "./MovieLoreSetupTab.svelte";
  import type { MovieLoreBodyProps } from "./MovieLoreBodyProps.ts";
  import { MovieLoreTabs } from "./MovieLoreTabs.ts";
  import { toLoreProgress } from "./toLoreProgress.ts";

  const {
    lore,
    media,
    isVip,
    activeTab,
    onTabChange,
    onReveal,
  }: MovieLoreBodyProps = $props();

  const watchedIdsStore = useWatchedMovieIds();
  const watchedIds = $derived($watchedIdsStore ?? new Set<number>());

  const mustWatchShows = $derived(lore.watchFirst?.shows ?? []);
  const watchedShowIdsStore = useWatchedShowIds(
    untrack(() => [
      ...mustWatchShows,
      ...lore.previouslyShows.map(({ show }) => show),
    ]),
  );
  const watchedShowIds = $derived($watchedShowIdsStore ?? new Set<number>());

  const isHistoryLoading = $derived(
    $watchedIdsStore == null || $watchedShowIdsStore == null,
  );

  const mustWatchIds = $derived(
    new Set(lore.watchFirst?.movies.map(({ id }) => id)),
  );
  const mustWatchShowIds = $derived(
    new Set(mustWatchShows.map(({ id }) => id)),
  );

  const progress = $derived(
    toLoreProgress({
      earlier: lore.earlier,
      mustWatchIds,
      watchedIds,
      mustWatchShows,
      watchedShowIds,
    }),
  );

  const hasProgress = $derived(
    lore.earlier.length > 0 || mustWatchShows.length > 0,
  );

  const isProgressShown = $derived(
    hasProgress && !(activeTab === MovieLoreTabs.Setup && lore.watchFirst),
  );
</script>

{#snippet setupView()}
  <div class="lore-panel">
    <MovieLoreSetupTab
      {lore}
      {watchedIds}
      {watchedShowIds}
      {isHistoryLoading}
    />
  </div>
{/snippet}

{#snippet loreView()}
  <div class="lore-panel">
    <MovieLoreLoreTab
      {lore}
      {media}
      {mustWatchIds}
      {watchedIds}
      {mustWatchShowIds}
      {watchedShowIds}
      {onReveal}
    />
  </div>
{/snippet}

{#snippet lockedView()}
  <div class="lore-panel">
    <MovieLoreLocked
      locked={lore.locked}
      hasEarlier={lore.earlier.length > 0}
      type={media.type}
    />
  </div>
{/snippet}

{#snippet lockedIcon()}
  <LockIcon />
{/snippet}

{#if isProgressShown}
  <MovieLoreProgress
    {progress}
    isLoading={isHistoryLoading}
    title={media.title}
  />
{/if}

<div class="trakt-movie-lore-tabs">
  <TabView
    value={activeTab}
    onChange={onTabChange}
    tabs={[
      {
        value: MovieLoreTabs.Setup,
        label: m.tab_text_movie_lore_setup(),
        content: setupView,
      },
      {
        value: MovieLoreTabs.Lore,
        label: m.tab_text_movie_lore_lore(),
        content: lore.locked === null ? loreView : lockedView,
        icon: isVip ? undefined : lockedIcon,
      },
    ]}
  />
</div>

<style lang="scss">
  .trakt-movie-lore-tabs :global(.lore-panel) {
    margin-inline: calc(-1 * var(--ni-8));
  }
</style>
