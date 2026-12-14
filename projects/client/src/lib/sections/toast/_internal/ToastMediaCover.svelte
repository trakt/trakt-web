<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import ToastCover from "./ToastCover.svelte";
  import type { ToastMediaCoverProps } from "./ToastMediaCoverProps.ts";

  const { type, media, variant }: ToastMediaCoverProps = $props();
</script>

<ToastCover
  href={UrlBuilder.media(type, media.slug)}
  src={media[variant].url.thumb}
  title={media.title}
  alt={m.image_alt_media_poster({ title: media.title })}
/>
