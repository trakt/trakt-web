<script lang="ts">
  import { page } from "$app/state";
  import ShareButton from "$lib/components/buttons/share/ShareButton.svelte";
  import { openGraphUrlBuilder } from "$lib/sections/layout/_internal/openGraphUrlBuilder";
  import type { MediaShareButtonProps } from "./MediaShareButtonProps";

  const {
    title,
    style = "action",
    iconSize,
    media,
  }: MediaShareButtonProps = $props();

  const image = $derived(
    openGraphUrlBuilder({
      url: page.url,
      type: media.type,
      slug: page.params.slug ?? media.slug,
    }),
  );
</script>

<ShareButton
  {title}
  {image}
  {style}
  {iconSize}
  source={{ id: "media", type: media.type }}
/>
