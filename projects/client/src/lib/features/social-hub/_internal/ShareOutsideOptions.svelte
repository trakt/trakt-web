<script lang="ts">
  import { browser } from "$app/environment";
  import LinkIcon from "$lib/components/icons/LinkIcon.svelte";
  import ShareIconExperiment from "$lib/features/experiment/ShareIconExperiment.svelte";
  import TelegramIcon from "$lib/components/icons/TelegramIcon.svelte";
  import WhatsAppIcon from "$lib/components/icons/WhatsAppIcon.svelte";
  import { useShare } from "$lib/components/buttons/share/useShare";
  import type { ShareApp } from "$lib/components/buttons/share/models/ShareApp";
  import { useActionToast } from "$lib/features/action-toast/useActionToast";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { ShareSheetProps } from "../models/ShareSheetProps";

  const {
    title,
    url,
    image,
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

  const options = $derived([
    {
      key: "whatsapp",
      text: m.button_text_share_whatsapp(),
      label: m.button_text_share_whatsapp(),
      Icon: WhatsAppIcon,
      onSelect: () => sendToApp("whatsapp"),
    },
    {
      key: "telegram",
      text: m.button_text_share_telegram(),
      label: m.button_text_share_telegram(),
      Icon: TelegramIcon,
      onSelect: () => sendToApp("telegram"),
    },
    {
      key: "copy",
      text: m.button_text_copy_link(),
      label: m.button_text_copy_link(),
      Icon: LinkIcon,
      onSelect: copy,
    },
    ...(isNativeShareAvailable
      ? [
          {
            key: "more",
            text: m.button_text_share_more(),
            label: m.button_text_share_via(),
            Icon: ShareIconExperiment,
            onSelect: shareVia,
          },
        ]
      : []),
  ]);
</script>

<section class="trakt-share-outside-options">
  {#if hasHeading}
    <h2 class="small bold secondary">{m.header_share_sheet_share()}</h2>
  {/if}

  <div class="outside-options">
    {#each options as { key, text, label, Icon, onSelect } (key)}
      <button type="button" aria-label={label} onclick={onSelect}>
        <span class="option-icon"><Icon /></span>
        <span class="small ellipsis">{text}</span>
      </button>
    {/each}
  </div>
</section>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-share-outside-options {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);

    h2 {
      text-transform: uppercase;
    }

    .outside-options {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: var(--gap-xs);
      padding-block: var(--gap-xs);
    }

    button {
      all: unset;

      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--gap-xs);
      min-width: 0;

      color: var(--color-text-secondary);
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;

      .ellipsis {
        max-width: 100%;
      }

      .option-icon {
        display: flex;
        align-items: center;
        justify-content: center;

        width: var(--ni-48);
        height: var(--ni-48);
        border-radius: 50%;

        background-color: var(--color-card-background);
        box-shadow: var(--shadow-base);
        color: var(--color-text-primary);

        transition: transform var(--transition-increment) ease-in-out;

        :global(svg) {
          width: var(--ni-22);
          height: var(--ni-22);
        }
      }

      &:focus-visible .option-icon {
        outline: var(--border-thickness-xs) solid var(--purple-300);
        outline-offset: var(--ni-2);
      }

      &:active .option-icon {
        transform: scale(0.94);
      }

      @include for-mouse {
        &:hover {
          color: var(--color-text-primary);
        }
      }
    }
  }
</style>
