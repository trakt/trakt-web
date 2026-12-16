<script lang="ts">
  import WatchedTag from "$lib/components/media/tags/WatchedTag.svelte";
  import IndicatorTags from "$lib/components/tags/IndicatorTags.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import {
    type IsWatchedProps,
    useIsWatched,
  } from "$lib/sections/media-actions/mark-as-watched/useIsWatched.ts";

  const { media }: { media: IsWatchedProps } = $props();

  const { isWatched } = $derived(useIsWatched(media));
</script>

{#if $isWatched}
  <IndicatorTags>
    <span role="img" aria-label={m.tag_text_watched()}>
      <WatchedTag variant="full" />
    </span>
  </IndicatorTags>
{/if}
