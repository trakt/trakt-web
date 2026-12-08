<script lang="ts">
  import { browser } from "$app/environment";
  import { useShare } from "$lib/components/buttons/share/useShare";
  import CheckIcon from "$lib/components/icons/CheckIcon.svelte";
  import LinkIcon from "$lib/components/icons/LinkIcon.svelte";
  import ShareIconExperiment from "$lib/features/experiment/ShareIconExperiment.svelte";
  import { ACTION_TOAST_DURATION } from "$lib/features/action-toast/constants/index";
  import { useActionToast } from "$lib/features/action-toast/useActionToast";
  import * as m from "$lib/features/i18n/messages";
  import { onDestroy } from "svelte";
  import YirShareAction from "./YirShareAction.svelte";

  const {
    url,
    title,
    isQuiet = false,
  }: { url: string; title: string; isQuiet?: boolean } = $props();

  const { share, copyLink } = useShare({ id: "yir", type: "link" });
  const { notify } = useActionToast();

  const canShare = $derived(
    browser && Boolean(navigator.canShare?.({ title, url })),
  );

  let isCopied = $state(false);
  let copiedTimer: ReturnType<typeof setTimeout> | undefined;

  const showCopied = () => {
    isCopied = true;
    clearTimeout(copiedTimer);
    copiedTimer = setTimeout(() => (isCopied = false), ACTION_TOAST_DURATION);
  };

  const copy = async () => {
    const hasCopied = await copyLink(url).then(
      () => true,
      () => false,
    );

    if (!hasCopied) {
      notify({ message: m.text_share_link_copy_failed(), variant: "error" });
      return;
    }

    notify({ message: m.text_share_link_copied() });
    showCopied();
  };

  onDestroy(() => clearTimeout(copiedTimer));
</script>

{#if canShare}
  <YirShareAction
    label={m.button_text_share()}
    variant={isQuiet ? "tonal" : "primary"}
    onclick={() => share({ title, url })}
  >
    {#snippet icon()}
      <ShareIconExperiment />
    {/snippet}
  </YirShareAction>
{/if}

<YirShareAction
  label={isCopied ? m.text_share_link_copied() : m.button_text_copy_link()}
  variant={canShare || isQuiet ? "secondary" : "primary"}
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
