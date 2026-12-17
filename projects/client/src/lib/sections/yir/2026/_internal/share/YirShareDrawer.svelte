<script lang="ts">
  import { browser } from "$app/environment";
  import type { ShareApp } from "$lib/components/buttons/share/models/ShareApp";
  import { useShare } from "$lib/components/buttons/share/useShare";
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import Drawer from "$lib/components/drawer/Drawer.svelte";
  import DropdownGroup from "$lib/components/dropdown/DropdownGroup.svelte";
  import DropdownItem from "$lib/components/dropdown/DropdownItem.svelte";
  import CoverImageIcon from "$lib/components/icons/CoverImageIcon.svelte";
  import ArrowLeftIcon from "$lib/components/icons/ArrowLeftIcon.svelte";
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
  import { readFileAsDataUrl } from "$lib/features/share/readFileAsDataUrl";
  import { shareImageFile } from "$lib/features/share/shareImageFile";
  import { resolveSlurm } from "$lib/features/webview/resolveSlurm";
  import { NOOP_FN } from "$lib/utils/constants";
  import { downloadFile } from "$lib/utils/file/downloadFile";
  import { toShareUrl } from "$lib/utils/url/toShareUrl";
  import { onMount, type Snippet } from "svelte";
  import { toImageShareMode } from "./toImageShareMode";
  import YirShareImagePicker from "./YirShareImagePicker.svelte";
  import type { YirShareSheet } from "./YirShareSheet";

  type YirShareImage = YirShareSheet["images"][number];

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

  const IMAGE_LABELS = {
    share: m.button_text_share_image,
    save: m.button_text_save_image,
    open: m.yir_2026_share_open_image,
  };

  let files = $state<Partial<Record<YirShareImage["format"], File>>>({});
  let previews = $state<Partial<Record<YirShareImage["format"], string>>>({});
  let isPicking = $state(false);
  const isPickerShown = $derived(sheet.isPrivate || isPicking);

  onMount(() => {
    trackOpen({ source: SOURCE.id, type: SOURCE.type });
    if (imageMode === "open") return;

    sheet.images.forEach(({ format, url, fileName }) =>
      loadShareImageFileOnce({ url, fileName, fetch })
        .then(async (file) => {
          const preview = await readFileAsDataUrl(file);
          files = { ...files, [format]: file };
          previews = { ...previews, [format]: preview };
        })
        .catch(NOOP_FN),
    );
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

  const shareFile = (file: File, format: YirShareImage["format"]) => {
    const link = toShareUrl({ url: sheet.url, shareCode: $user?.shareCode });
    shareImageFile({
      file,
      title: sheet.title,
      text: sheet.isPrivate ? sheet.title : `${sheet.title}\n${link}`,
    })
      .then((isShared) => {
        if (!isShared) return;

        trackShare(`image-${format}`);
        onClose();
      })
      .catch(() =>
        notify({ message: m.text_share_image_failed(), variant: "error" }),
      );
  };

  const saveFile = (file: File, format: YirShareImage["format"]) => {
    downloadFile(file, file.name);
    trackShare(`save-image-${format}`);
    onClose();
  };

  const pickImage = ({ format }: YirShareImage) => {
    if (imageMode === "open") {
      trackShare(`open-image-${format}`);
      return onClose();
    }

    const file = files[format];
    if (!file) return;
    if (imageMode === "share") return shareFile(file, format);

    saveFile(file, format);
  };
</script>

{#snippet backButton()}
  <ActionButton
    label={m.button_label_back()}
    style="ghost"
    onclick={() => (isPicking = false)}
  >
    <ArrowLeftIcon />
  </ActionButton>
{/snippet}

{#snippet group(title: string, items: Snippet)}
  <section class="share-group">
    <p class="share-group-title tag secondary uppercase">{title}</p>
    <DropdownGroup>
      {@render items()}
    </DropdownGroup>
  </section>
{/snippet}

{#snippet messaging()}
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
{/snippet}

{#snippet socials()}
  <DropdownItem onclick={() => (isPicking = true)}>
    {IMAGE_LABELS[imageMode]()}
    {#snippet icon()}
      <CoverImageIcon />
    {/snippet}
  </DropdownItem>
{/snippet}

{#snippet other()}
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
{/snippet}

<Drawer
  {onClose}
  onDismiss={isPicking ? () => (isPicking = false) : onClose}
  title={isPickerShown ? m.yir_2026_share_pick_image() : m.button_text_share()}
  metaInfo={isPickerShown ? undefined : sheet.title}
  leading={isPicking ? backButton : undefined}
  size="auto"
>
  {#if isPickerShown}
    <YirShareImagePicker
      images={sheet.images}
      mode={imageMode}
      previewOf={({ format, url }) =>
        imageMode === "open" ? url : previews[format]}
      onPick={pickImage}
    />
  {:else}
    <div class="trakt-yir-share-drawer">
      {@render group(m.yir_2026_share_group_messaging(), messaging)}
      {#if sheet.images.length > 0}
        {@render group(m.yir_2026_share_group_socials(), socials)}
      {/if}
      {@render group(m.yir_2026_share_group_other(), other)}
    </div>
  {/if}
</Drawer>

<style lang="scss">
  .trakt-yir-share-drawer {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);

    .share-group {
      display: flex;
      flex-direction: column;
      gap: var(--gap-xs);
    }

    .share-group-title {
      margin: 0;
      padding-inline-start: var(--ni-16);
    }
  }
</style>
