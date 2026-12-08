<script lang="ts">
  import { browser } from "$app/environment";
  import DropdownGroup from "$lib/components/dropdown/DropdownGroup.svelte";
  import DropdownItem from "$lib/components/dropdown/DropdownItem.svelte";
  import EmailIcon from "$lib/components/icons/EmailIcon.svelte";
  import LinkIcon from "$lib/components/icons/LinkIcon.svelte";
  import ShareIcon from "$lib/components/icons/ShareIcon.svelte";
  import { useShare } from "$lib/components/buttons/share/useShare";
  import { useActionToast } from "$lib/features/action-toast/useActionToast";
  import * as m from "$lib/features/i18n/messages.ts";
  import { copyToClipboard } from "$lib/utils/clipboard/copyToClipboard";
  import type { ShareSheetProps } from "../models/ShareSheetProps";

  const {
    title,
    url,
    image,
    source,
    onClose,
  }: ShareSheetProps & { onClose: () => void } = $props();

  const { share, toLink } = $derived(useShare(source));
  const { notify } = useActionToast();

  const isNativeShareAvailable = $derived(
    browser && !!navigator.canShare && navigator.canShare({ title, url }),
  );

  const copyLink = async () => {
    const isCopied = await copyToClipboard(toLink(url)).then(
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

  const sendEmail = () => {
    const subject = encodeURIComponent(title);
    const body = encodeURIComponent(toLink(url));
    window.location.assign(`mailto:?subject=${subject}&body=${body}`);
    onClose();
  };
</script>

<section class="trakt-share-outside-options">
  <h2 class="small bold secondary">{m.header_share_sheet_share()}</h2>

  <DropdownGroup>
    <DropdownItem onclick={copyLink}>
      {m.button_text_copy_link()}
      {#snippet icon()}
        <LinkIcon />
      {/snippet}
    </DropdownItem>

    {#if isNativeShareAvailable}
      <DropdownItem onclick={shareVia}>
        {m.button_text_share_via()}
        {#snippet icon()}
          <ShareIcon />
        {/snippet}
      </DropdownItem>
    {/if}

    <DropdownItem onclick={sendEmail}>
      {m.button_text_share_email()}
      {#snippet icon()}
        <EmailIcon />
      {/snippet}
    </DropdownItem>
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
