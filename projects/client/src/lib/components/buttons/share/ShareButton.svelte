<script lang="ts">
  import { browser } from "$app/environment";
  import { page } from "$app/state";
  import DropdownItem from "$lib/components/dropdown/DropdownItem.svelte";
  import ShareIconExperiment from "$lib/features/experiment/ShareIconExperiment.svelte";
  import * as m from "$lib/features/i18n/messages";
  import { toSendablePath } from "$lib/features/social-hub/toSendablePath";
  import { useShareSheet } from "$lib/features/social-hub/useShareSheet";
  import type { DrilldownSource } from "$lib/sections/lists/components/models/DrilldownSource";
  import ActionButton from "../ActionButton.svelte";
  import Button from "../Button.svelte";
  import { useShare } from "./useShare";

  type ShareButtonProps = {
    title: string;
    urlOverride?: string;
    image?: string;
    style?: "action" | "button" | "dropdown-item";
    source: DrilldownSource;
    size?: "normal" | "small";
    iconSize?: "default" | "small";
    onclick?: () => void;
  };

  const {
    title,
    urlOverride,
    image,
    source,
    style = "action",
    size = "normal",
    iconSize = "default",
    onclick,
  }: ShareButtonProps = $props();

  const data = $derived({
    title,
    url: browser
      ? new URL(urlOverride ?? page.url, page.url).toString()
      : (urlOverride ?? ""),
  });

  const { open: openShareSheet } = useShareSheet();

  const hasShareSheet = $derived(toSendablePath(data.url) != null);
  const isShareable = $derived(
    hasShareSheet ||
      (browser && !!navigator.canShare && navigator.canShare(data)),
  );
  const { share: shareFn } = $derived(useShare(source));
  const share = () => {
    if (hasShareSheet) {
      openShareSheet({ ...data, image, source });
    } else {
      shareFn({ ...data, image });
    }

    onclick?.();
  };
</script>

{#if isShareable}
  {#if style === "action"}
    <ActionButton
      label={m.button_label_share({ title })}
      style="ghost"
      {size}
      onclick={share}
    >
      <ShareIconExperiment size={iconSize} />
    </ActionButton>
  {/if}

  {#if style === "button"}
    <Button
      label={m.button_label_share({ title })}
      size="small"
      variant="primary"
      color="purple"
      style="outline"
      onclick={share}
    >
      {m.button_text_share()}
      {#snippet icon()}
        <ShareIconExperiment size={iconSize} />
      {/snippet}
    </Button>
  {/if}

  {#if style === "dropdown-item"}
    <DropdownItem onclick={share}>
      {m.button_text_share()}
      {#snippet icon()}
        <ShareIconExperiment size={iconSize} />
      {/snippet}
    </DropdownItem>
  {/if}
{/if}
