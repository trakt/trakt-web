<script lang="ts">
  import { isToastEnabledForStyle } from "../_internal/isToastEnabledForStyle";
  import WatchlistButton from "$lib/components/buttons/watchlist/WatchlistButton.svelte";
  import BookmarkIcon from "$lib/components/icons/BookmarkIcon.svelte";
  import { delightStage } from "$lib/features/delight/delightStage.ts";
  import RibbonDrop from "$lib/features/delight/RibbonDrop.svelte";
  import { ConfirmationType } from "$lib/features/confirmation/models/ConfirmationType";
  import { useConfirm } from "$lib/features/confirmation/useConfirm";
  import { useWatchlist } from "./useWatchlist";
  import type { WatchlistActionProps } from "./WatchListActionProps";

  const {
    style = "action",
    size = "normal",
    title,
    i18n,
    onAdd,
    ...target
  }: WatchlistActionProps = $props();

  const {
    addToWatchlist,
    isWatchlistUpdating,
    isWatchlisted,
    isQueued,
    removeFromWatchlist,
  } = $derived(
    useWatchlist({
      ...target,
      isToastEnabled: isToastEnabledForStyle(style),
    }),
  );

  let ribbon = $state<"idle" | "waiting" | "dropping">("idle");

  const add = async () => {
    if ($delightStage) ribbon = "waiting";

    try {
      await addToWatchlist(() => {
        if ($delightStage) ribbon = "dropping";
      });
    } finally {
      if (ribbon === "waiting") ribbon = "idle";
    }
  };

  const { confirm } = useConfirm();
  const confirmRemove = $derived(
    confirm({
      type: ConfirmationType.RemoveFromWatchList,
      title,
      onConfirm: removeFromWatchlist,
    }),
  );
</script>

{#snippet celebration()}
  {@const iconSize = style === "action" ? "small" : "normal"}
  {#if ribbon === "dropping"}
    <RibbonDrop size={iconSize} onsettled={() => (ribbon = "idle")} />
  {:else}
    <BookmarkIcon state="missing" size={iconSize} />
  {/if}
{/snippet}

<WatchlistButton
  {i18n}
  type={style}
  {title}
  {size}
  isWatchlisted={$isWatchlisted}
  isWatchlistUpdating={$isWatchlistUpdating}
  isQueued={$isQueued}
  onAdd={() => {
    add();
    onAdd?.();
  }}
  celebration={ribbon === "idle" ? undefined : celebration}
  onRemove={confirmRemove}
/>
