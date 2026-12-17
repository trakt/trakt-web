<script lang="ts">
  import { useShare } from "$lib/components/buttons/share/useShare";
  import DropdownItem from "$lib/components/dropdown/DropdownItem.svelte";
  import CoverImageIcon from "$lib/components/icons/CoverImageIcon.svelte";
  import { useActionToast } from "$lib/features/action-toast/useActionToast";
  import { useUser } from "$lib/features/auth/stores/useUser";
  import * as m from "$lib/features/i18n/messages.ts";
  import { canShareImageFile } from "$lib/features/share/canShareImageFile";
  import { loadShareImageFileOnce } from "$lib/features/share/loadShareImageFileOnce";
  import { shareImageFile } from "$lib/features/share/shareImageFile";
  import { toShareUrl } from "$lib/utils/url/toShareUrl";
  import { onMount } from "svelte";
  import type { ShareSheetImage } from "../models/ShareSheetImage";
  import type { ShareSheetProps } from "../models/ShareSheetProps";

  const {
    title,
    url,
    images,
    source,
    onClose,
  }: Pick<ShareSheetProps, "title" | "url" | "source"> & {
    images: ReadonlyArray<ShareSheetImage>;
    onClose: () => void;
  } = $props();

  const { trackShare } = $derived(useShare(source));
  const { user } = useUser();
  const { notify } = useActionToast();

  const canShareFiles = canShareImageFile(
    new File([], "image.jpg", { type: "image/jpeg" }),
  );

  const load = ({ url, fileName }: ShareSheetImage) =>
    loadShareImageFileOnce({ url, fileName, fetch });

  // navigator.share needs the tap's transient activation, so the files are
  // fetched as the drawer opens instead of on the tap.
  onMount(() => {
    images.forEach((image) => load(image).catch(() => undefined));
  });

  const download = (file: File) => {
    const href = URL.createObjectURL(file);
    const link = Object.assign(document.createElement("a"), {
      href,
      download: file.name,
    });
    link.click();
    URL.revokeObjectURL(href);
  };

  const send = async (file: File) => {
    if (!canShareImageFile(file)) {
      download(file);
      return true;
    }

    const link = toShareUrl({ url, shareCode: $user?.shareCode });
    return await shareImageFile({ file, title, text: `${title}\n${link}` });
  };

  const pick = async (image: ShareSheetImage) => {
    const isSent = await load(image)
      .then(send)
      .catch(() => {
        notify({ message: m.text_share_image_failed(), variant: "error" });
        return false;
      });
    if (!isSent) return;

    trackShare();
    onClose();
  };
</script>

{#each images as image (image.url)}
  <DropdownItem onclick={() => pick(image)}>
    {canShareFiles ? m.button_text_share_image() : m.button_text_save_image()}
    {#snippet icon()}
      <CoverImageIcon />
    {/snippet}
  </DropdownItem>
{/each}
