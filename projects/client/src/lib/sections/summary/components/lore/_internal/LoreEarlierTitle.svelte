<script lang="ts">
  import DefaultMediaItem from "$lib/sections/lists/components/DefaultMediaItem.svelte";
  import SkeletonCard from "$lib/sections/lists/components/SkeletonCard.svelte";
  import { fromRune } from "$lib/utils/store/fromRune.svelte.ts";
  import type { WatchFirstTitle } from "../../movie-lore/WatchFirstTitle.ts";
  import { useLoreEntry } from "../../movie-lore/useLoreEntry.ts";

  const { title }: { title: WatchFirstTitle } = $props();

  const entry = useLoreEntry(
    fromRune(() => ({ type: title.type, slug: title.item.slug })),
  );
</script>

{#if $entry === undefined}
  <SkeletonCard index={0} listIndex={1} />
{:else if $entry}
  <DefaultMediaItem
    type={$entry.type}
    media={$entry}
    style="cover"
    source="movie-lore"
    mode="standalone"
    canDeemphasize
  />
{/if}
