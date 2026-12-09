<script lang="ts">
  import DropdownItem from "$lib/components/dropdown/DropdownItem.svelte";
  import DeleteIcon from "$lib/components/icons/DeleteIcon.svelte";
  import TrackIcon from "$lib/components/icons/TrackIcon.svelte";
  import ActionButton from "../ActionButton.svelte";
  import Button from "../Button.svelte";
  import { useDangerButton } from "../_internal/useDangerButton";
  import { RemoveFromHistoryButtonIntlProvider } from "./RemoveFromHistoryButtonIntlProvider";
  import type { RemoveFromHistoryButtonProps } from "./RemoveFromHistoryButtonProps";

  const {
    i18n = RemoveFromHistoryButtonIntlProvider,
    title,
    onRemove,
    isRemoving,
    style,
    tone = "default",
    ...props
  }: RemoveFromHistoryButtonProps = $props();

  const preferredColor = $derived(
    style === "dropdown-item" ? "default" : "purple",
  );

  const { color, variant, ...events } = $derived(
    useDangerButton({ isActive: true, color: preferredColor }),
  );

  const commonProps: Omit<ButtonProps, "children"> = $derived({
    label: i18n.label({ title }),
    color: $color,
    onclick: onRemove,
    disabled: isRemoving,
    ...events,
  });
</script>

{#if style === "normal"}
  <Button {...commonProps} {variant} {...props}>
    {i18n.text()}
    {#snippet icon()}
      <TrackIcon state="watched" />
    {/snippet}
  </Button>
{/if}

{#if style === "action"}
  <ActionButton {...commonProps} {variant} {...props} style="ghost">
    <DeleteIcon />
  </ActionButton>
{/if}

{#if style === "dropdown-item"}
  <DropdownItem
    {...commonProps}
    {...tone === "danger" ? { color: "red" as const } : {}}
  >
    {i18n.text()}
    {#snippet icon()}
      {#if tone === "danger"}
        <DeleteIcon />
      {:else}
        <TrackIcon state="watched" />
      {/if}
    {/snippet}
  </DropdownItem>
{/if}
