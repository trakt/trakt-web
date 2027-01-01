<script lang="ts">
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import CloseIcon from "$lib/components/icons/CloseIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { on } from "svelte/events";
  import type { LoreStoryDialogProps } from "./LoreStoryDialogProps.ts";
  import { toStoryStep } from "./toStoryStep.ts";

  // Shorter drags are taps.
  const SWIPE_DISTANCE = 45;
  // The leading third of a card goes back, the rest goes on.
  const BACK_ZONE = 1 / 3;
  // A longer press only holds the card still.
  const HOLD_MS = 300;

  const {
    label,
    title,
    subtitle,
    cardKey,
    art,
    progress,
    controls,
    footer,
    children,
    onStep,
    onHold,
    onTogglePause,
    onClose,
  }: LoreStoryDialogProps & ChildrenProps = $props();

  let dialog: HTMLDialogElement | undefined;
  let frame = $state<HTMLElement>();
  let body = $state<HTMLElement>();
  let press: { at: number; x: number } | null = null;
  let hasHandled = false;

  const isRtl = () => document.documentElement.dir === "rtl";

  const isControl = (event: Event) =>
    (event.target as HTMLElement).closest("button, a") !== null;

  function onPointerDown(event: PointerEvent) {
    hasHandled = false;
    if (isControl(event) || event.button > 0) return;

    press = { at: event.timeStamp, x: event.clientX };
    onHold?.(true);
  }

  function release() {
    press = null;
    onHold?.(false);
  }

  function onPointerUp(event: PointerEvent) {
    if (!press) return;

    const distance = event.clientX - press.x;
    const isSwipe = event.pointerType !== "mouse" &&
      Math.abs(distance) >= SWIPE_DISTANCE;
    hasHandled = isSwipe || event.timeStamp - press.at > HOLD_MS;
    release();

    if (!isSwipe) return;

    const isForward = isRtl() ? distance > 0 : distance < 0;
    onStep(isForward ? 1 : -1);
  }

  function onTap(event: MouseEvent) {
    if (hasHandled || isControl(event) || !frame) return;

    const { left, width } = frame.getBoundingClientRect();
    const fromLeft = (event.clientX - left) / (width || 1);
    const fromStart = isRtl() ? 1 - fromLeft : fromLeft;

    onStep(fromStart < BACK_ZONE ? -1 : 1);
  }

  function onKeyDown(event: KeyboardEvent) {
    event.stopPropagation();

    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }

    if (event.key === " " && onTogglePause && !isControl(event)) {
      event.preventDefault();
      onTogglePause();
      return;
    }

    const delta = toStoryStep(event.key, isRtl());
    if (delta === 0) return;

    event.preventDefault();
    onStep(delta);
  }

  const modal = (element: HTMLDialogElement) => {
    dialog = element;
    if (typeof element.showModal === "function") {
      element.showModal();
    } else {
      element.open = true;
    }
    element.focus();

    const listeners = [
      on(element, "keydown", onKeyDown),
      on(element, "click", onTap),
      on(element, "pointerdown", onPointerDown),
      on(element, "pointerup", onPointerUp),
      on(element, "pointercancel", release),
    ];

    return () => listeners.forEach((off) => off());
  };

  const startCard = () => {
    if (body) body.scrollTop = 0;
    if (!dialog?.contains(document.activeElement)) dialog?.focus();
  };
</script>

<dialog
  class="trakt-lore-story-dialog"
  class:is-holdable={onHold !== undefined}
  aria-label={label}
  tabindex="-1"
  oncancel={(event) => {
    event.preventDefault();
    onClose();
  }}
  {@attach modal}
>
  <div class="story-frame" bind:this={frame}>
    <div class="story-art">
      {@render art()}
    </div>

    {@render progress()}

    <div class="story-header">
      <div class="story-heading">
        <p class="bold ellipsis">{title}</p>
        {#if subtitle !== undefined}
          <p class="small ellipsis story-subtitle">{subtitle}</p>
        {/if}
      </div>
      <span class="story-controls">
        {@render controls?.()}
        <ActionButton
          label={m.button_label_lore_close_story()}
          style="ghost"
          onclick={onClose}
        >
          <CloseIcon />
        </ActionButton>
      </span>
    </div>

    <div class="story-body" aria-live="polite" bind:this={body}>
      {#key cardKey}
        <div class="story-card" {@attach startCard}>
          {@render children()}
        </div>
      {/key}
    </div>

    {@render footer?.()}
  </div>
</dialog>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-lore-story-dialog {
    --color-foreground: var(--shade-10);
    --color-text-primary: var(--shade-10);
    --color-text-secondary: var(--shade-300);
    --color-outline-text: var(--shade-10);
    --color-outline-stroke: color-mix(
      in srgb,
      var(--shade-10) 45%,
      transparent
    );

    box-sizing: border-box;
    width: 100%;
    max-width: 100%;
    height: 100%;
    height: 100dvh;
    max-height: 100dvh;
    margin: 0;
    padding: 0;
    border: 0;
    outline: none;
    overflow: hidden;
    overscroll-behavior: contain;

    background: var(--shade-940);
    color: var(--shade-10);
    touch-action: pan-y;

    &.is-holdable {
      user-select: none;
    }

    &::backdrop {
      background: color-mix(in srgb, var(--shade-940) 90%, transparent);
    }

    .story-frame {
      position: relative;
      isolation: isolate;
      display: flex;
      flex-direction: column;
      box-sizing: border-box;
      width: min(calc(var(--ni-292) * 2), 100%);
      height: 100%;
      margin-inline: auto;
      padding-inline: var(--ni-16);
      padding-block: calc(var(--ni-12) + env(safe-area-inset-top, 0px))
        calc(var(--ni-12) + env(safe-area-inset-bottom, 0px));
      overflow: hidden;

      @include for-desktop {
        margin-block: var(--ni-24);
        height: calc(100% - var(--ni-48));
        border-radius: var(--border-radius-xl);
      }

      @include for-tablet-lg {
        margin-block: var(--ni-24);
        height: calc(100% - var(--ni-48));
        border-radius: var(--border-radius-xl);
      }
    }

    .story-art {
      position: absolute;
      inset: 0;
      z-index: -1;
    }

    .story-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--gap-s);
      padding-block-start: var(--ni-8);
    }

    .story-heading {
      min-width: 0;
      text-shadow: 0 0 var(--ni-8) var(--shade-940);
    }

    .story-subtitle {
      min-height: 1.3em;
    }

    .story-controls {
      display: flex;
      flex-shrink: 0;

      :global(.trakt-action-button) {
        --button-size: var(--ni-44);
        min-width: var(--ni-44);
        min-height: var(--ni-44);
      }
    }

    .story-body {
      display: flex;
      flex: 1;
      flex-direction: column;
      min-height: 0;
      overflow-y: auto;
      scrollbar-width: none;
      touch-action: pan-y;
      padding-block: var(--gap-m) var(--ni-24);
      padding-inline: var(--ni-8);
      mask-image: linear-gradient(
        to bottom,
        black calc(100% - var(--ni-24)),
        transparent
      );
    }

    .story-card {
      display: flex;
      flex-direction: column;
      gap: var(--gap-s);
      margin-block-start: auto;
      overflow-wrap: anywhere;

      > :global(h2) {
        font-size: min(var(--ni-28), 10vw);
        line-height: 1.15;
        text-wrap: balance;
        hyphens: auto;
        hyphenate-limit-chars: 14 6 6;
      }

      > :global(p) {
        font-size: var(--story-text-size, var(--font-size-title));
        line-height: var(--story-line-height, 1.5);
        text-wrap: pretty;
      }

      :global(.trakt-button) {
        align-self: flex-start;
        min-height: var(--ni-44);
      }

      @media (prefers-reduced-motion: no-preference) {
        animation: story-card-in calc(var(--transition-increment) * 1.5)
          ease-out;
      }
    }
  }

  @keyframes story-card-in {
    from {
      opacity: 0;
      translate: 0 var(--ni-8);
    }
  }
</style>
