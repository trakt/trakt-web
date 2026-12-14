<script lang="ts">
  import type { MediaEntry } from "$lib/requests/models/MediaEntry";
  import type { MediaType } from "$lib/requests/models/MediaType";
  import TrailerButton from "$lib/sections/summary/components/_internal/TrailerButton.svelte";
  import NotesButton from "./NotesButton.svelte";

  const {
    variant,
    style = "action",
    media,
  }: {
    title: string;
    type: MediaType;
    variant?: "primary" | "secondary";
    style?: "action" | "dropdown-item";
    media: MediaEntry;
  } = $props();
</script>

{#if media.trailer}
  <TrailerButton slug={media.slug} trailer={media.trailer} {style} />
{/if}

<NotesButton {style} {variant} {media} />
