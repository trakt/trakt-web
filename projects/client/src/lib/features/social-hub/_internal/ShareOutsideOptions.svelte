<script lang="ts">
  import { browser } from "$app/environment";
  import DropdownGroup from "$lib/components/dropdown/DropdownGroup.svelte";
  import DropdownItem from "$lib/components/dropdown/DropdownItem.svelte";
  import LinkIcon from "$lib/components/icons/LinkIcon.svelte";
  import ShareIconExperiment from "$lib/features/experiment/ShareIconExperiment.svelte";
  import TelegramIcon from "$lib/components/icons/TelegramIcon.svelte";
  import WhatsAppIcon from "$lib/components/icons/WhatsAppIcon.svelte";
  import { useShare } from "$lib/components/buttons/share/useShare";
  import type { ShareApp } from "$lib/components/buttons/share/models/ShareApp";
  import { useActionToast } from "$lib/features/action-toast/useActionToast";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { ShareSheetProps } from "../models/ShareSheetProps";
  import ShareImageRows from "./ShareImageRows.svelte";

  const {
    title,
    url,
    image,
    images,
    source,
    onClose,
    hasHeading = true,
  }: ShareSheetProps & { onClose: () => void; hasHeading?: boolean } = $props();

  const { share, shareOnApp, copyLink } = $derived(useShare(source));
  const { notify } = useActionToast();

  const isNativeShareAvailable = $derived(
    browser && !!navigator.canShare && navigator.canShare({ title, url }),
  );

  const copy = async () => {
    const isCopied = await copyLink(url).then(
      () => true,
      () => false,
    );

    notify(
      isCopied
        ? { message: m.text_share_link_copied() }
        : { message: m.text_share_link_copy_failed(), variant: "error" },
    );
    onClose();
  };

  const shareVia = async () => {
    try {
      await share({ title, url, image });
    } finally {
      onClose();
    }
  };

  const sendToApp = (app: ShareApp) => {
    shareOnApp({ title, url, app });
    onClose();
  };
</script>

<section class="trakt-share-outside-options">
  {#if hasHeading}
    <h2 class="small bold secondary">{m.header_share_sheet_share()}</h2>
  {/if}

  <DropdownGroup>
    <DropdownItem onclick={() => sendToApp("whatsapp")}>
      {m.button_text_share_whatsapp()}
      {#snippet icon()}
        <WhatsAppIcon />
      {/snippet}
    </DropdownItem>

    <DropdownItem onclick={() => sendToApp("telegram")}>
      {m.button_text_share_telegram()}
      {#snippet icon()}
        <TelegramIcon />
      {/snippet}
    </DropdownItem>

    <DropdownItem onclick={copy}>
      {m.button_text_copy_link()}
      {#snippet icon()}
        <LinkIcon />
      {/snippet}
    </DropdownItem>

    {#if isNativeShareAvailable}
      <DropdownItem onclick={shareVia}>
        {m.button_text_share_via()}
        {#snippet icon()}
          <ShareIconExperiment />
        {/snippet}
      </DropdownItem>
    {/if}

    {#if images?.length}
      <ShareImageRows {title} {url} {images} {source} {onClose} />
    {/if}
  </DropdownGroup>
</section>

<style>
  .trakt-share-outside-options {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);

    h2 {
      text-transform: uppercase;
    }
  }
</style>
