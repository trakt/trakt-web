<script lang="ts">
  import DropdownItem from "$lib/components/dropdown/DropdownItem.svelte";
  import IconWrapper from "$lib/components/icons/IconWrapper.svelte";
  import ShareIcon from "$lib/components/icons/ShareIcon.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import * as m from "$lib/features/i18n/messages.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import { onMount } from "svelte";

  type ShareImageItemProps = {
    type: "movie" | "show";
    slug: string;
    title: string;
  };

  const { type, slug, title }: ShareImageItemProps = $props();

  const { track } = useTrack(AnalyticsEvent.Share);

  let file = $state<File | null>(null);

  // The share sheet must open inside the tap, so the image is fetched as soon
  // as the menu renders rather than after the click.
  onMount(() => {
    const controller = new AbortController();

    fetch(UrlBuilder.api.shareableImage(type, slug).story(), {
      signal: controller.signal,
    })
      .then((response) => (response.ok ? response.blob() : null))
      .then((blob) => {
        if (!blob) return;
        file = new File([blob], `${slug}.png`, { type: blob.type });
      })
      .catch(() => undefined);

    return () => controller.abort();
  });

  const share = () => {
    if (!file) return;

    navigator
      .share({ files: [file], title })
      .then(() => track({ source: "story-image", type }))
      .catch(() => undefined);
  };
</script>

<DropdownItem
  onclick={share}
  disabled={!file}
  label={m.button_label_share_as_image({ title })}
>
  {m.button_text_share_as_image()}
  {#snippet icon()}
    <IconWrapper isLoading={!file}>
      <ShareIcon />
    </IconWrapper>
  {/snippet}
</DropdownItem>
