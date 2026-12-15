<script lang="ts">
  import ShareButton from "$lib/components/buttons/share/ShareButton.svelte";
  import type { EpisodeShareButtonProps } from "./EpisodeShareButtonProps";

  const {
    title,
    style = "action",
    iconSize,
  }: EpisodeShareButtonProps = $props();
</script>

<ShareButton {title} {style} {iconSize} source={{ id: "episode" }} />
