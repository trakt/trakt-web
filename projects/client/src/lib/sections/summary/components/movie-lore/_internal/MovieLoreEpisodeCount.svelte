<script lang="ts">
  import EpisodeCountTag from "$lib/components/media/tags/EpisodeCountTag.svelte";
  import { TagIntlProvider } from "$lib/components/media/tags/TagIntlProvider";
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import type { LoreShow } from "$lib/requests/models/LoreShow.ts";
  import { fromRune } from "$lib/utils/store/fromRune.svelte.ts";
  import { useLoreEntry } from "../useLoreEntry.ts";

  const { show }: { show: LoreShow } = $props();

  const entry = useLoreEntry(
    fromRune(() => ({ type: "show", slug: show.slug })),
  );
</script>

{#if $entry === undefined}
  <span class="trakt-movie-lore-episode-count" aria-hidden="true">
    <Skeleton width="var(--ni-40)" height="var(--ni-16)" />
  </span>
{:else if $entry && $entry.episode.count > 0}
  <span class="trakt-movie-lore-episode-count">
    <EpisodeCountTag i18n={TagIntlProvider} count={$entry.episode.count} />
  </span>
{/if}

<style lang="scss">
  .trakt-movie-lore-episode-count {
    display: inline-flex;
    flex-shrink: 0;
  }
</style>
