<script lang="ts">
  import { browser } from "$app/environment";
  import { page } from "$app/state";
  import DropdownItem from "$lib/components/dropdown/DropdownItem.svelte";
  import ShareIcon from "$lib/components/icons/ShareIcon.svelte";
  import * as m from "$lib/features/i18n/messages";
  import { toSendablePath } from "$lib/features/social-hub/toSendablePath";
  import { useShareSheet } from "$lib/features/social-hub/useShareSheet";
  import { useSocialHub } from "$lib/features/social-hub/useSocialHub";
  import type { DrilldownSource } from "$lib/sections/lists/components/models/DrilldownSource";
  import ActionButton from "../ActionButton.svelte";
  import { useShare } from "./useShare";

  type ShareButtonProps = {
    title: string;
    urlOverride?: string;
    image?: string;
    style?: "action" | "dropdown-item";
    source: DrilldownSource;
  };

  const {
    title,
    urlOverride,
    image,
    source,
    style = "action",
  }: ShareButtonProps = $props();

  const data = $derived({
    title,
    url: urlOverride ?? (browser ? page.url.toString() : ""),
  });

  const { isActive: isSocialHubActive } = useSocialHub();
  const { open: openShareSheet } = useShareSheet();

  const hasShareSheet = $derived(
    $isSocialHubActive && toSendablePath(data.url) != null,
  );
  const isShareable = $derived(
    hasShareSheet ||
      (browser && !!navigator.canShare && navigator.canShare(data)),
  );
  const { share: shareFn } = $derived(useShare(source));
  const share = $derived(() =>
    hasShareSheet
      ? openShareSheet({ ...data, image, source })
      : shareFn({ ...data, image }),
  );
</script>

{#if isShareable}
  {#if style === "action"}
    <ActionButton
      label={m.button_label_share({ title })}
      style="ghost"
      onclick={share}
    >
      <ShareIcon />
    </ActionButton>
  {/if}

  {#if style === "dropdown-item"}
    <DropdownItem onclick={share}>
      {m.button_text_share()}
      {#snippet icon()}
        <ShareIcon />
      {/snippet}
    </DropdownItem>
  {/if}
{/if}
