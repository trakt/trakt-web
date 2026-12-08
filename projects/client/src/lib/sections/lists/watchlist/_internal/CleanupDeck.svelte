<script lang="ts">
  import { shortcut, type ShortcutEventDetail } from "@svelte-put/shortcut";
  import Button from "$lib/components/buttons/Button.svelte";
  import CaretLeftIcon from "$lib/components/icons/CaretLeftIcon.svelte";
  import CaretRightIcon from "$lib/components/icons/CaretRightIcon.svelte";
  import BookmarkIcon from "$lib/components/icons/BookmarkIcon.svelte";
  import CloseIcon from "$lib/components/icons/CloseIcon.svelte";
  import DeleteIcon from "$lib/components/icons/DeleteIcon.svelte";
  import { createSwipeGesture } from "$lib/components/swipe-deck/createSwipeGesture.svelte.ts";
  import SwipeCard from "$lib/components/swipe-deck/SwipeCard.svelte";
  import { SWIPE_COMMIT_DISTANCE } from "$lib/components/swipe-deck/SWIPE_COMMIT_DISTANCE.ts";
  import type { SwipeDirection } from "$lib/components/swipe-deck/SwipeDirection.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import TodayPosterDetails from "$lib/sections/today/TodayPosterDetails.svelte";
  import { portalToBody } from "$lib/utils/actions/portalToBody.ts";
  import { trapFocus } from "$lib/utils/actions/trapFocus.ts";
  import { toMediaMetaLine } from "$lib/utils/formatting/string/toMediaMetaLine.ts";
  import { toPluralMessage } from "$lib/utils/formatting/string/toPluralMessage.ts";
  import { safeLocalStorage } from "$lib/utils/storage/safeStorage.ts";
  import { onDestroy } from "svelte";
  import type { CleanupDeckItem } from "./CleanupDeckItem.ts";
  import type { CleanupTarget } from "./CleanupTarget.ts";
  import CleanupReasonTags from "./CleanupReasonTags.svelte";

  const LEAVE_DURATION = 260;
  const HINT_SEEN_KEY = "trakt-cleanup-deck-hint-seen";

  const {
    items,
    onDrop,
    onKeep,
    onDone,
    onUndoAll,
    onClose,
  }: {
    items: CleanupDeckItem[];
    onDrop: (target: CleanupTarget) => Promise<void>;
    onKeep: () => void;
    onDone: () => void;
    onUndoAll: (targets: CleanupTarget[]) => Promise<void>;
    onClose: () => void;
  } = $props();

  let position = $state(0);
  let dropped = $state<CleanupDeckItem[]>([]);
  let leavingFor = $state<{ key: string; direction: SwipeDirection } | null>(
    null,
  );
  let isFlipped = $state(false);
  let isRestoring = $state(false);
  let isRestored = $state(false);
  let isHintSeen = $state(safeLocalStorage.getItem(HINT_SEEN_KEY) === "true");
  let leaveTimer: ReturnType<typeof setTimeout> | undefined;
  const pendingDrops: Promise<void>[] = [];

  onDestroy(() => clearTimeout(leaveTimer));

  const current = $derived(items.at(position));
  const next = $derived(items.at(position + 1));
  const isDone = $derived(current == null);
  const leaving = $derived(
    leavingFor?.key === current?.key ? (leavingFor?.direction ?? null) : null,
  );
  const gesture = createSwipeGesture({
    isLocked: () => leaving != null,
    onStart: () => markHintSeen(),
    onCommit: (direction) => commit(direction),
    onTap: () => flip(),
  });

  const isHinting = $derived(!isHintSeen && position === 0 && !isDone);
  const strength = $derived(
    Math.min(Math.abs(gesture.dx) / SWIPE_COMMIT_DISTANCE, 1),
  );

  const flip = () => {
    markHintSeen();
    isFlipped = !isFlipped;
  };

  const markHintSeen = () => {
    if (isHintSeen) return;
    isHintSeen = true;
    safeLocalStorage.setItem(HINT_SEEN_KEY, "true");
  };

  const commit = (direction: SwipeDirection) => {
    const item = current;
    if (!item || leaving) return;

    markHintSeen();
    leavingFor = { key: item.key, direction };

    leaveTimer = setTimeout(() => {
      gesture.reset();
      isFlipped = false;

      if (direction === "left") {
        dropped = [...dropped, item];
        pendingDrops.push(
          onDrop(item.target).catch(() => {
            dropped = dropped.filter(({ key }) => key !== item.key);
          }),
        );
      } else {
        onKeep();
      }

      position += 1;
      if (position >= items.length) onDone();
    }, LEAVE_DURATION);
  };

  const undoAll = async () => {
    isRestoring = true;
    try {
      await Promise.allSettled(pendingDrops);
      await onUndoAll(dropped.map(({ target }) => target));
      isRestored = true;
    } catch {
      isRestored = false;
    } finally {
      isRestoring = false;
    }
  };

  const keyTriggers = [
    { key: "Escape", callback: () => onClose() },
    { key: "ArrowLeft", callback: () => commit("left") },
    { key: "ArrowRight", callback: () => commit("right") },
    {
      key: "Enter",
      callback: ({ originalEvent }: ShortcutEventDetail) => {
        if (originalEvent.target instanceof HTMLButtonElement) return;
        flip();
      },
    },
  ];
</script>

<svelte:window use:shortcut={{ trigger: keyTriggers }} />

<div
  class="trakt-cleanup-deck"
  role="dialog"
  aria-modal="true"
  aria-label={m.header_cleanup_deck()}
  use:portalToBody
  use:trapFocus
>
  {#if current}
    <div class="deck-backdrop" aria-hidden="true">
      <CrossOriginImage src={current.media.cover.url.medium} alt="" />
    </div>
    <div class="deck-fade" aria-hidden="true"></div>
  {/if}

  {#if current}
    <div class="deck-layout">
      <header class="deck-header">
        <div class="deck-heading">
          <h2 class="ellipsis">{m.header_cleanup_deck()}</h2>
          <p class="small secondary">
            <b class="deck-count">
              {m.text_cleanup_deck_count({
                current: position + 1,
                total: items.length,
              })}
            </b>
          </p>
        </div>
        <button
          type="button"
          class="deck-ghost"
          aria-label={m.button_label_close()}
          onclick={onClose}
        >
          <CloseIcon />
        </button>
      </header>

      <div class="deck-stage">
        <div
          class="deck-card-box"
          role="group"
          aria-label={current.media.title}
          onpointerdown={gesture.onpointerdown}
          onpointermove={gesture.onpointermove}
          onpointerup={gesture.onpointerup}
          onpointercancel={gesture.onpointerup}
        >
          {#if next}
            <div class="deck-behind" aria-hidden="true">
              <CrossOriginImage src={next.media.poster.url.medium} alt="" />
            </div>
          {/if}
          {#key current.key}
            <div class="deck-card-enter" class:is-advancing={position > 0}>
              <SwipeCard
                poster={current.media.poster.url.medium}
                alt={m.image_alt_media_poster({ title: current.media.title })}
                dx={gesture.dx}
                {leaving}
                isDragging={gesture.isDragging}
                {isFlipped}
                {isHinting}
                leftStamp={m.button_text_cleanup_deck_drop()}
                rightStamp={m.button_text_cleanup_deck_keep()}
                hintLabel={m.tag_cleanup_deck_tap_details()}
              >
                {#snippet back()}
                  <TodayPosterDetails media={current.media} />
                {/snippet}
              </SwipeCard>
            </div>
          {/key}
        </div>
      </div>

      <div class="deck-text">
        <h2 class="ellipsis">{current.media.title}</h2>
        <p class="small secondary">{toMediaMetaLine(current.media)}</p>
        <CleanupReasonTags reasons={current.reasons} layout="row" />
      </div>

      <div class="deck-actions">
        <div class="deck-action">
          <button
            type="button"
            class="deck-button is-drop"
            aria-label={m.button_label_cleanup_deck_drop({
              title: current.media.title,
            })}
            style:--button-scale={gesture.dx < 0 ? 1 + strength * 0.2 : 1}
            onclick={() => commit("left")}
          >
            <DeleteIcon />
          </button>
          <span class="deck-label is-drop">
            {m.button_text_cleanup_deck_drop()}
          </span>
        </div>

        <div class="deck-swipe-hint" aria-hidden="true">
          <CaretLeftIcon />
          <span>{m.text_cleanup_deck_or_swipe()}</span>
          <CaretRightIcon />
        </div>

        <div class="deck-action">
          <button
            type="button"
            class="deck-button is-keep"
            aria-label={m.button_label_cleanup_deck_keep({
              title: current.media.title,
            })}
            style:--button-scale={gesture.dx > 0 ? 1 + strength * 0.2 : 1}
            onclick={() => commit("right")}
          >
            <BookmarkIcon state="added" size="normal" />
          </button>
          <span class="deck-label is-keep">
            {m.button_text_cleanup_deck_keep()}
          </span>
        </div>
      </div>
    </div>
  {:else}
    <div class="deck-layout">
      <header class="deck-header">
        <span class="deck-heading"></span>
        <button
          type="button"
          class="deck-ghost"
          aria-label={m.button_label_close()}
          onclick={onClose}
        >
          <CloseIcon />
        </button>
      </header>

      <div class="deck-summary">
        <h2>
          {#if isRestored}
            {m.header_cleanup_deck_restored()}
          {:else if dropped.length === 0}
            {m.header_cleanup_deck_dropped_none()}
          {:else}
            {toPluralMessage(
              dropped.length,
              m.header_cleanup_deck_dropped_one,
              m.header_cleanup_deck_dropped_other,
            )}
          {/if}
        </h2>
        <p class="secondary">
          {m.text_cleanup_deck_kept({ count: items.length - dropped.length })}
        </p>
      </div>

      <div class="deck-buttons">
        {#if dropped.length > 0 && !isRestored}
          <Button
            color="purple"
            variant="secondary"
            style="outline"
            label={m.button_label_cleanup_deck_undo_all()}
            disabled={isRestoring}
            onclick={undoAll}
          >
            {m.button_text_cleanup_deck_undo_all()}
          </Button>
        {/if}
        <Button
          color="purple"
          label={m.button_text_cleanup_deck_back()}
          onclick={onClose}
        >
          {m.button_text_cleanup_deck_back()}
        </Button>
      </div>
    </div>
  {/if}
</div>

<style lang="scss">
  .trakt-cleanup-deck {
    --swipe-card-left-stamp: var(--red-300);
    --swipe-card-left-tint: var(--red-500);

    position: fixed;
    inset: 0;
    z-index: var(--layer-overlay);

    overflow: hidden;
    background: var(--color-background);
    color: var(--color-text-primary);
  }

  .deck-backdrop {
    position: absolute;
    inset: 0;
    opacity: 0.35;

    :global(img) {
      width: 100%;
      height: 100%;
      object-fit: cover;
      filter: blur(var(--ni-24));
    }
  }

  .deck-fade {
    position: absolute;
    inset: 0;

    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--color-background) 40%, transparent) 0%,
      color-mix(in srgb, var(--color-background) 10%, transparent) 30%,
      var(--color-background) 70%
    );
  }

  .deck-layout {
    position: relative;
    box-sizing: border-box;
    height: 100%;
    max-width: var(--ni-520);
    margin-inline: auto;

    display: flex;
    flex-direction: column;
    gap: var(--gap-m);
    padding: var(--gap-s) var(--gap-m) var(--gap-l);
    padding-block-start: calc(var(--gap-s) + env(safe-area-inset-top));
    padding-block-end: calc(var(--gap-l) + env(safe-area-inset-bottom));
  }

  .deck-header {
    display: flex;
    align-items: center;
    gap: var(--gap-xs);
  }

  .deck-heading {
    display: flex;
    flex-direction: column;
    gap: var(--ni-2);
    flex: 1;
    min-width: 0;

    h2,
    p {
      margin: 0;
    }
  }

  .deck-count {
    color: var(--color-text-primary);
  }

  .deck-ghost {
    all: unset;
    display: grid;
    place-items: center;
    width: var(--ni-44);
    height: var(--ni-44);

    border-radius: 50%;
    color: var(--color-text-primary);
    cursor: pointer;

    :global(svg) {
      width: var(--ni-24);
      height: var(--ni-24);
    }

    &:focus-visible {
      outline: var(--border-thickness-xs) solid var(--purple-300);
      outline-offset: var(--ni-2);
    }
  }

  .deck-stage {
    position: relative;
    flex: 1;
    min-height: 0;

    display: flex;
    align-items: center;
    justify-content: center;
  }

  .deck-card-box {
    position: relative;
    height: 100%;
    max-height: var(--ni-520);
    aspect-ratio: 2 / 3;

    touch-action: none;
    user-select: none;
    cursor: grab;
  }

  .deck-behind {
    position: absolute;
    inset: 0;
    overflow: hidden;

    border-radius: var(--border-radius-l);
    box-shadow: var(--shadow-base);
    opacity: 0.55;
    transform: translateY(var(--ni-10)) scale(0.94);

    :global(img) {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .deck-card-enter {
    position: absolute;
    inset: 0;

    &.is-advancing {
      animation: deck-card-advance calc(2 * var(--transition-increment))
        cubic-bezier(0.2, 0.8, 0.2, 1);

      @media (prefers-reduced-motion: reduce) {
        animation: none;
      }
    }
  }

  @keyframes deck-card-advance {
    from {
      opacity: 0.55;
      transform: translateY(var(--ni-10)) scale(0.94);
    }
  }

  .deck-text {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);
    min-height: var(--ni-64);

    p,
    h2 {
      margin: 0;
    }
  }

  .deck-actions {
    display: flex;
    direction: ltr;
    align-items: center;
    justify-content: space-between;
    padding-inline: var(--gap-m);
  }

  .deck-action {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--ni-6);
  }

  .deck-label {
    font-size: var(--font-size-text-small);
    font-weight: 700;

    &.is-drop {
      color: var(--red-300);
    }

    &.is-keep {
      color: var(--color-text-emphasis);
    }
  }

  .deck-button {
    all: unset;
    display: grid;
    place-items: center;
    width: var(--ni-64);
    height: var(--ni-64);

    border-radius: 50%;
    box-shadow: var(--shadow-floating);
    cursor: pointer;

    transform: scale(var(--button-scale, 1));
    transition: transform var(--transition-increment) ease-out;

    :global(svg) {
      width: var(--ni-28);
      height: var(--ni-28);
    }

    &:focus-visible {
      outline: var(--border-thickness-xs) solid var(--purple-300);
      outline-offset: var(--ni-2);
    }

    &.is-drop {
      background: var(--color-card-background);
      color: var(--red-300);
    }

    &.is-keep {
      background: var(--purple-500);
      color: var(--purple-50);
    }
  }

  .deck-swipe-hint {
    display: flex;
    align-items: center;
    gap: var(--ni-6);

    color: var(--color-text-secondary);
    font-size: var(--font-size-text-small);

    :global(svg) {
      width: var(--ni-12);
      height: var(--ni-12);
    }
  }

  .deck-summary {
    flex: 1;

    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--gap-xs);
    text-align: center;

    h2,
    p {
      margin: 0;
    }
  }

  .deck-buttons {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);
  }
</style>
