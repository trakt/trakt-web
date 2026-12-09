<script lang="ts">
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import type { MarkAsWatchedButtonIntl } from "$lib/components/buttons/mark-as-watched/MarkAsWatchedButtonIntl";
  import { MarkAsWatchedButtonIntlProvider } from "$lib/components/buttons/mark-as-watched/MarkAsWatchedButtonIntlProvider";
  import FastRewindIcon from "$lib/components/icons/FastRewindIcon.svelte";
  import TrackIcon from "$lib/components/icons/TrackIcon.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import { ConfirmationType } from "$lib/features/confirmation/models/ConfirmationType";
  import { useConfirm } from "$lib/features/confirmation/useConfirm";
  import * as m from "$lib/features/i18n/messages.ts";
  import {
    useMarkAsWatched,
    type MarkAsWatchedStoreProps,
  } from "$lib/sections/media-actions/mark-as-watched/useMarkAsWatched";
  import { markAsWatchedDrawerStore } from "./_internal/markAsWatchedDrawerStore";
  import { toTrackActionKind } from "./toTrackActionKind";
  import { useIsWatchAgainEnabled } from "./useIsWatchAgainEnabled";
  import { useWatchProgress } from "./_internal/useWatchProgress";
  import { toWatchStateShow } from "./_internal/watch-state/toWatchStateShow";
  import { watchStateDrawerStore } from "./_internal/watch-state/watchStateDrawerStore";

  type TrackButtonProps = MarkAsWatchedStoreProps & {
    title: string;
    i18n?: MarkAsWatchedButtonIntl;
  };

  const {
    title,
    i18n = MarkAsWatchedButtonIntlProvider,
    ...target
  }: TrackButtonProps = $props();

  const { isMarkingAsWatched, isWatchable, isWatched, removeWatched } =
    $derived(useMarkAsWatched(target));
  const isWatchAgainEnabled = useIsWatchAgainEnabled();
  const { track: trackWatchAgain } = useTrack(AnalyticsEvent.WatchAgain);
  const { progress } = $derived(useWatchProgress(target));

  const { confirm } = useConfirm();
  const openMarkAsWatchedDrawer = $derived(() => {
    markAsWatchedDrawerStore.open({
      title,
      mediaStore: { ...target },
    });
  });
  const confirmRemoveWatched = $derived(
    confirm({
      type: ConfirmationType.RemoveFromWatched,
      title,
      onConfirm: removeWatched,
    }),
  );

  const watchStateShow = $derived(toWatchStateShow(target));

  const fill = $derived.by(() => {
    if ($progress === undefined) return undefined;

    return $isWatched ? 100 : $progress;
  });

  const kind = $derived(
    toTrackActionKind({
      hasWatchState: watchStateShow != null,
      isWatched: $isWatched,
      isWatchAgainEnabled: $isWatchAgainEnabled,
    }),
  );
  const isWatchAgain = $derived(kind === "watch-again");

  const handler = (ev: MouseEvent) => {
    if (watchStateShow) {
      watchStateDrawerStore.open({
        title,
        show: watchStateShow,
        mediaStore: { ...target },
      });
      return;
    }

    if (isWatchAgain) {
      trackWatchAgain({ type: target.type });
      openMarkAsWatchedDrawer();
      return;
    }

    if ($isWatched) {
      confirmRemoveWatched(ev);
      return;
    }

    openMarkAsWatchedDrawer();
  };
</script>

<trakt-track-action class:is-watchable={isWatchable}>
  <ActionButton
    disabled={$isMarkingAsWatched || !isWatchable}
    label={watchStateShow
      ? m.button_label_manage_progress({ title })
      : i18n.label({
          title,
          isRemovable: $isWatched && !isWatchAgain,
          isRewatching: isWatchAgain,
        })}
    onclick={handler}
    variant={$isWatched ? "primary" : "secondary"}
    color="purple"
    progress={fill}
  >
    {#if isWatchAgain}
      <FastRewindIcon />
    {:else}
      <TrackIcon state={$isWatched ? "watched" : "unwatched"} />
    {/if}
  </ActionButton>
</trakt-track-action>

<style>
  trakt-track-action {
    display: flex;
    flex-grow: 1;

    /* ActionButton renders a wrapper around its button, so stretch the direct
       child to keep the grow chain intact down to the button. */
    > :global(*) {
      flex-grow: 1;
    }

    :global(.trakt-action-button) {
      flex-grow: 1;

      :global(svg) {
        width: var(--ni-24);
        height: var(--ni-24);
      }
    }

    &.is-watchable {
      :global(.trakt-action-button[disabled]) {
        background-color: var(--color-foreground-action-button);
        color: var(--color-background-action-button);
      }
    }
  }
</style>
