<script lang="ts">
  import { browser } from "$app/environment";
  import type { ShareApp } from "$lib/components/buttons/share/models/ShareApp";
  import { useShare } from "$lib/components/buttons/share/useShare";
  import Drawer from "$lib/components/drawer/Drawer.svelte";
  import DropdownGroup from "$lib/components/dropdown/DropdownGroup.svelte";
  import DropdownItem from "$lib/components/dropdown/DropdownItem.svelte";
  import CoverImageIcon from "$lib/components/icons/CoverImageIcon.svelte";
  import ExternalLinkIcon from "$lib/components/icons/ExternalLinkIcon.svelte";
  import LinkIcon from "$lib/components/icons/LinkIcon.svelte";
  import TelegramIcon from "$lib/components/icons/TelegramIcon.svelte";
  import WhatsAppIcon from "$lib/components/icons/WhatsAppIcon.svelte";
  import { useActionToast } from "$lib/features/action-toast/useActionToast";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import { useUser } from "$lib/features/auth/stores/useUser";
  import ShareIconExperiment from "$lib/features/experiment/ShareIconExperiment.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { canShareImageFile } from "$lib/features/share/canShareImageFile";
  import { loadShareImageFileOnce } from "$lib/features/share/loadShareImageFileOnce";
  import { shareImageFile } from "$lib/features/share/shareImageFile";
  import { resolveSlurm } from "$lib/features/webview/resolveSlurm";
  import { downloadFile } from "$lib/utils/file/downloadFile";
  import { toShareUrl } from "$lib/utils/url/toShareUrl";
  import { onMount } from "svelte";
  import { toImageShareMode } from "./toImageShareMode";
  import type { YirShareSheet } from "./YirShareSheet";

  const { sheet, onClose }: { sheet: YirShareSheet; onClose: () => void } =
    $props();

  const SOURCE = { id: "yir", type: "link" } as const;

  const { share, shareOnApp, copyLink, trackShare } = useShare(SOURCE);
  const { track: trackOpen } = useTrack(AnalyticsEvent.ShareOpen);
  const { user } = useUser();
  const { notify } = useActionToast();

  const isNativeShareAvailable = $derived(
    browser &&
      !!navigator.canShare &&
      navigator.canShare({ title: sheet.title, url: sheet.url }),
  );

  const imageMode = toImageShareMode({
    canShareFiles: canShareImageFile(
      new File([], "image.jpg", { type: "image/jpeg" }),
    ),
    isWebview: Boolean(resolveSlurm()),
  });

  let storyFile = $state<File>();

  onMount(() => {
    trackOpen({ source: SOURCE.id, type: SOURCE.type });
    if (!sheet.storyImage || imageMode === "open") return;

    loadShareImageFileOnce({ ...sheet.storyImage, fetch })
      .then((file) => (storyFile = file))
      .catch(() => undefined);
  });

  const copy = async () => {
    const isCopied = await copyLink(sheet.url).then(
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
      await share({
        title: sheet.title,
        text: sheet.title,
        url: sheet.url,
        image: sheet.image,
      });
    } finally {
      onClose();
    }
  };

  const sendToApp = (app: ShareApp) => {
    shareOnApp({ title: sheet.title, url: sheet.url, app });
    onClose();
  };

  const shareFile = (file: File) => {
    const link = toShareUrl({ url: sheet.url, shareCode: $user?.shareCode });
    shareImageFile({
      file,
      title: sheet.title,
      text: `${sheet.title}\n${link}`,
    })
      .then((isShared) => {
        if (!isShared) return;

        trackShare("image");
        onClose();
      })
      .catch(() =>
        notify({ message: m.text_share_image_failed(), variant: "error" }),
      );
  };

  const saveFile = (file: File) => {
    downloadFile(file, file.name);
    trackShare("save-image");
    onClose();
  };

  const sendStoryFile = () => {
    if (!storyFile) return;
    if (imageMode === "share") return shareFile(storyFile);

    saveFile(storyFile);
  };

  const openStoryImage = () => {
    trackShare("open-image");
    onClose();
  };
</script>

<Drawer
  {onClose}
  title={m.button_text_share()}
  metaInfo={sheet.title}
  size="auto"
>
  <DropdownGroup>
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

    {#if sheet.storyImage && imageMode === "open"}
      <DropdownItem
        href={sheet.storyImage.url}
        target="_blank"
        onclick={openStoryImage}
      >
        {m.yir_2026_share_open_image()}
        {#snippet icon()}
          <ExternalLinkIcon />
        {/snippet}
      </DropdownItem>
    {:else if sheet.storyImage}
      <DropdownItem disabled={!storyFile} onclick={sendStoryFile}>
        {imageMode === "share"
          ? m.button_text_share_image()
          : m.button_text_save_image()}
        {#snippet icon()}
          <CoverImageIcon />
        {/snippet}
      </DropdownItem>
    {/if}
  </DropdownGroup>
</Drawer>
