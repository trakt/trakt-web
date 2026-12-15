<script lang="ts">
  import { page } from "$app/state";
  import ShareButton from "$lib/components/buttons/share/ShareButton.svelte";
  import type { MediaEntry } from "$lib/requests/models/MediaEntry";
  import { openGraphUrlBuilder } from "$lib/sections/layout/_internal/openGraphUrlBuilder";

  const {
    title,
    style = "action",
    media,
  }: {
    title: string;
    style?: "action" | "dropdown-item";
    media: MediaEntry;
  } = $props();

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
  source={{ id: "media", type: media.type }}
/>
