<script lang="ts">
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import CloseIcon from "$lib/components/icons/CloseIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import StorySlides from "$lib/components/story/StorySlides.svelte";
  import type { StoryTapZone } from "$lib/components/story/StoryTapZone.ts";
  import StoryTapZones from "$lib/components/story/StoryTapZones.svelte";
  import { toStoryStep } from "$lib/components/story/toStoryStep.ts";
  import { useStoryPress } from "$lib/components/story/useStoryPress.svelte.ts";
  import { on } from "svelte/events";
  import type { LoreStoryDialogProps } from "./LoreStoryDialogProps.ts";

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
    canStep,
    onStep,
    onHold,
    onTogglePause,
    onClose,
  }: LoreStoryDialogProps & ChildrenProps = $props();

  let dialog: HTMLDialogElement | undefined;
  let direction = $state<1 | -1>(1);

  const press = useStoryPress(() => dialog);

  const isRtl = () => document.documentElement.dir === "rtl";

  const isControl = (event: Event) =>
    (event.target as HTMLElement).closest("button, a") !== null;

  function move(delta: 1 | -1) {
    direction = delta;
    onStep(delta);
  }

  const swipe = (delta: 1 | -1) => {
    if (!canStep(delta)) return false;

    move(delta);
    return true;
  };

  const tapZone = (zone: StoryTapZone, event: MouseEvent) =>
    press.tap({ zone, event, move: () => move(zone === "previous" ? -1 : 1) });

  const pressStart = (event: PointerEvent) => {
    press.start(event);
    onHold?.(true);
  };

  const pressEnd = () => {
    press.end();
    onHold?.(false);
  };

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
    move(delta);
  }

  const modal = (element: HTMLDialogElement) => {
    dialog = element;
    if (typeof element.showModal === "function") {
      element.showModal();
    } else {
      element.open = true;
    }
    element.focus();

    return on(element, "keydown", onKeyDown);
  };

  const startCard = () => {
    if (!dialog?.contains(document.activeElement)) dialog?.focus();
  };
</script>

<dialog
  class="trakt-lore-story-dialog"
  aria-label={label}
  tabindex="-1"
  oncancel={(event) => {
    event.preventDefault();
    onClose();
  }}
  {@attach modal}
>
  <div class="story-frame">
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

    <div class="story-stage" aria-live="polite">
      <StorySlides slideKey={cardKey} {direction} onSwipe={swipe}>
        <div class="story-body">
          <div class="story-card" {@attach startCard}>
            {@render children()}
            <StoryTapZones
              zones={[
                { zone: "previous", label: m.button_label_lore_previous_card() },
                { zone: "next", label: m.button_label_lore_next_card() },
              ]}
              onTap={tapZone}
              onPressStart={pressStart}
              onPressEnd={pressEnd}
            />
          </div>
        </div>
      </StorySlides>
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

    user-select: none;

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
      --story-side: calc(
        var(--ni-16) +
          max(env(safe-area-inset-left, 0px), env(safe-area-inset-right, 0px))
      );
      padding-inline: var(--story-side);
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

    .story-stage {
      display: flex;
      flex: 1;
      flex-direction: column;
      min-height: 0;
      margin-inline: calc(-1 * var(--story-side));
    }

    .story-body {
      display: flex;
      flex: 1;
      flex-direction: column;
      min-height: 0;
      overflow: hidden auto;
      scrollbar-width: none;
      touch-action: pan-y;
      mask-image: linear-gradient(
        to bottom,
        black calc(100% - var(--ni-24)),
        transparent
      );
    }

    .story-card {
      --story-tap-gutter: 0px;

      position: relative;
      display: flex;
      flex: 1 0 auto;
      flex-direction: column;
      justify-content: flex-end;
      gap: var(--gap-s);
      padding-block: var(--gap-m) var(--ni-24);
      padding-inline: calc(var(--story-side) + var(--ni-8));
      overflow-wrap: anywhere;

      > :global(:not(.trakt-story-tap-zone, h2, p)) {
        position: relative;
        z-index: calc(var(--layer-floating) + 1);
      }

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
    }
  }
</style>
