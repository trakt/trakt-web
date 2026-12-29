<script lang="ts">
  import DefaultMediaItem from "../components/DefaultMediaItem.svelte";
  import type { MediaCardProps } from "../components/models/MediaCardProps";
  import type { PopularEntry } from "./usePopularList";

  const {
    type,
    media,
    style,
    mode,
  }: Omit<MediaCardProps<PopularEntry>, "popupActions"> = $props();
</script>

<DefaultMediaItem
  {type}
  {media}
  {style}
  {mode}
  source="popular"
  canDeemphasize
/>
