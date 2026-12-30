<script lang="ts">
  import MarkAsWatchedButton from "$lib/components/buttons/mark-as-watched/MarkAsWatchedButton.svelte";
  import { ConfirmationType } from "$lib/features/confirmation/models/ConfirmationType";
  import type { WatchEffect } from "$lib/features/delight/models/WatchEffect";
  import SquashedTick from "$lib/features/delight/SquashedTick.svelte";
  import TickDraw from "$lib/features/delight/TickDraw.svelte";
  import { useConfirm } from "$lib/features/confirmation/useConfirm";
  import { time } from "$lib/utils/timing/time.ts";
  import { onDestroy } from "svelte";
  import { markAsWatchedDrawerStore } from "./_internal/markAsWatchedDrawerStore";
  import type { MarkAsWatchedActionProps } from "./MarkAsWatchedActionProps";
  import { useMarkAsWatched } from "./useMarkAsWatched";

  const {
    style = "action",
    size = "normal",
    title,
    i18n,
    mode,
    isLoading,
    onWatched,
    ...target
  }: MarkAsWatchedActionProps = $props();

  const {
    isMarkingAsWatched,
    isWatched,
    isQueued,
    markAsWatched,
    removeWatched,
    isWatchable,
  } = $derived(useMarkAsWatched(target));

  const CELEBRATION_DURATION = time.seconds(2.5);

  let effect = $state<WatchEffect>("none");
  let settle: ReturnType<typeof setTimeout> | undefined;

  const celebrate = (saved: WatchEffect) => {
    clearTimeout(settle);
    effect = saved;
    settle = setTimeout(() => (effect = "none"), CELEBRATION_DURATION);
  };

  onDestroy(() => clearTimeout(settle));

  const { confirm } = useConfirm();
  const confirmMarkAsWatched = $derived(
    confirm({
      type: ConfirmationType.MarkAsWatched,
      title,
      target,
      onConfirm: async () => {
        const wasWatched = $isWatched;
        await markAsWatched(undefined, celebrate);

        if (!wasWatched) {
          onWatched?.();
        }
      },
    }),
  );
  const confirmRemoveFromWatched = $derived(
    confirm({
      type: ConfirmationType.RemoveFromWatched,
      title,
      onConfirm: () => {
        effect = "none";
        removeWatched();
      },
    }),
  );

  const onAsk = $derived(() => {
    markAsWatchedDrawerStore.open({
      title,
      mediaStore: { ...target },
      onWatched,
      onSaved: celebrate,
    });
  });
</script>

{#snippet celebration()}
  {#if effect === "rewatched"}
    <SquashedTick />
  {:else}
    <TickDraw />
  {/if}
{/snippet}

{#if isWatchable}
  <MarkAsWatchedButton
    {style}
    {title}
    {size}
    {i18n}
    {mode}
    {isLoading}
    isWatched={$isWatched}
    isMarkingAsWatched={$isMarkingAsWatched}
    isQueued={$isQueued}
    onWatch={confirmMarkAsWatched}
    onRemove={confirmRemoveFromWatched}
    {onAsk}
    celebration={effect === "none" ? undefined : celebration}
  />
{/if}
