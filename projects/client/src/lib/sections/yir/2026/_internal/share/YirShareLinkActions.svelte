<script lang="ts">
  import { browser } from "$app/environment";
  import { useShare } from "$lib/components/buttons/share/useShare";
  import CheckIcon from "$lib/components/icons/CheckIcon.svelte";
  import LinkIcon from "$lib/components/icons/LinkIcon.svelte";
  import ShareIcon from "$lib/components/icons/ShareIcon.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import * as m from "$lib/features/i18n/messages";
  import { copyToClipboard } from "$lib/utils/clipboard/copyToClipboard";
  import { time } from "$lib/utils/timing/time";
  import { onDestroy } from "svelte";
  import YirShareAction from "./YirShareAction.svelte";

  const { url, title }: { url: string; title: string } = $props();

  const COPIED_DURATION = time.seconds(2);

  const { share, toLink } = useShare({ id: "yir", type: "link" });
  const { track } = useTrack(AnalyticsEvent.Share);

  const canShare = $derived(
    browser && Boolean(navigator.canShare?.({ title, url })),
  );

  let isCopied = $state(false);
  let copiedTimer: ReturnType<typeof setTimeout> | undefined;

  const copy = async () => {
    await copyToClipboard(toLink(url));
    track({ source: "yir", type: "link-copy" });

    isCopied = true;
    clearTimeout(copiedTimer);
    copiedTimer = setTimeout(() => (isCopied = false), COPIED_DURATION);
  };

  onDestroy(() => clearTimeout(copiedTimer));
</script>

{#if canShare}
  <YirShareAction
    label={m.button_text_share()}
    variant="primary"
    onclick={() => share({ title, url })}
  >
    {#snippet icon()}
      <ShareIcon />
    {/snippet}
  </YirShareAction>
{/if}

<YirShareAction
  label={isCopied ? m.text_share_link_copied() : m.button_text_copy_link()}
  variant={canShare ? "secondary" : "primary"}
  onclick={copy}
>
  {#snippet icon()}
    {#if isCopied}
      <CheckIcon />
    {:else}
      <LinkIcon />
    {/if}
  {/snippet}
</YirShareAction>
