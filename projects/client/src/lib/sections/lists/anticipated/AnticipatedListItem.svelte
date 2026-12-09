<script lang="ts">
  import DefaultMediaItem from "../components/DefaultMediaItem.svelte";
  import type { MediaCardProps } from "../components/models/MediaCardProps";
  import type { AnticipatedEntry } from "./useAnticipatedList";

  const { type, media, style, mode }: MediaCardProps<AnticipatedEntry> =
    $props();
</script>

<DefaultMediaItem
  {type}
  {media}
  {mode}
  {style}
  source="anticipated"
  canDeemphasize
/>
