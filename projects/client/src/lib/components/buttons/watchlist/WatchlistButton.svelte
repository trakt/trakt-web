<script lang="ts">
  import QueuedIndicator from "$lib/components/badge/QueuedIndicator.svelte";
  import QueuedTag from "$lib/components/badge/QueuedTag.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import Button from "$lib/components/buttons/Button.svelte";
  import DropdownItem from "$lib/components/dropdown/DropdownItem.svelte";
  import BookmarkIcon from "$lib/components/icons/BookmarkIcon.svelte";
  import LoadingIndicator from "$lib/components/icons/LoadingIndicator.svelte";
  import { DpadNavigationType } from "$lib/features/navigation/models/DpadNavigationType";
  import ActionButton from "../ActionButton.svelte";
  import { useDangerButton } from "../useDangerButton";
  import { WatchlistButtonIntlProvider } from "./WatchlistButtonIntlProvider";
  import type { WatchlistButtonProps } from "./WatchlistButtonProps";

  const {
    i18n = WatchlistButtonIntlProvider,
    title,
    isWatchlistUpdating,
    isWatchlisted,
    isQueued = false,
    type,
    onAdd,
    onRemove,
    size,
    celebration,
    ...props
  }: WatchlistButtonProps = $props();

  const handler = $derived(isWatchlisted ? onRemove : onAdd);

  const preferredColor = $derived(
    type === "dropdown-item" ? "default" : "purple",
  );

  const { color, variant, ...events } = $derived(
    useDangerButton({ isActive: isWatchlisted, color: preferredColor }),
  );
  const state = $derived(isWatchlisted ? "added" : "missing");

  const label = $derived(
    isQueued
      ? `${i18n.label({ isWatchlisted, title })} (${m.label_queued_action()})`
      : i18n.label({ isWatchlisted, title }),
  );

  const actionProps = $derived({
    label,
    onclick: handler,
    // A queued action stays disabled so it can't be re-triggered while it
    // waits to sync - the pending pill signals it's already been actioned.
    disabled: isWatchlistUpdating || isQueued,
    ...events,
  });

  const commonProps: Omit<ButtonProps, "children"> = $derived({
    color: $color,
    ...actionProps,
  });
</script>

{#if type === "normal"}
  <div data-dpad-navigation={DpadNavigationType.List} style="display: contents">
    <Button
      {...commonProps}
      {variant}
      {...props}
      {size}
      navigationType={DpadNavigationType.Item}
    >
      {i18n.text({ isWatchlisted, title })}
      {#if isQueued}<QueuedTag />{/if}
      {#snippet icon()}
        {#if celebration}
          {@render celebration()}
        {:else}
          <BookmarkIcon {state} size="normal" />
        {/if}
      {/snippet}
    </Button>
  </div>
{/if}

{#if type === "action"}
  <QueuedIndicator {isQueued}>
    <ActionButton style="ghost" {...actionProps} {...props} {size}>
      {#if celebration}
        {@render celebration()}
      {:else}
        <BookmarkIcon {state} />
      {/if}
    </ActionButton>
  </QueuedIndicator>
{/if}

{#if type === "dropdown-item"}
  <DropdownItem {...commonProps} {...props}>
    {i18n.text({ isWatchlisted, title })}
    {#if isQueued}<QueuedTag />{/if}
    {#snippet icon()}
      <!-- FIXME: generalize this and do this for all applicable buttons/items  -->
      {#if isWatchlistUpdating && !isQueued}
        <LoadingIndicator />
      {:else}
        <BookmarkIcon {state} size="normal" />
      {/if}
    {/snippet}
  </DropdownItem>
{/if}
