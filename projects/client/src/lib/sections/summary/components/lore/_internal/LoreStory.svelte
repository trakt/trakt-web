<script lang="ts">
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import Button from "$lib/components/buttons/Button.svelte";
  import CaretLeftIcon from "$lib/components/icons/CaretLeftIcon.svelte";
  import CaretRightIcon from "$lib/components/icons/CaretRightIcon.svelte";
  import CloseIcon from "$lib/components/icons/CloseIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { on } from "svelte/events";
  import type { LoreStoryProps } from "./LoreStoryProps.ts";
  import { toCoverPosition } from "./toCoverPosition.ts";
  import { toEntriesLabel } from "./toEntriesLabel.ts";
  import { toFormLabel } from "./toFormLabel.ts";
  import { toSourceLabel } from "./toSourceLabel.ts";
  import { toStoryCards } from "./toStoryCards.ts";
  import { toStoryStep } from "./toStoryStep.ts";

  // Shorter drags are taps.
  const SWIPE_DISTANCE = 45;
  // The leading third of a card goes back, the rest goes on.
  const BACK_ZONE = 1 / 3;

  const {
    chapter,
    next,
    source,
    image,
    onComplete,
    onNextChapter,
    onAllChapters,
    onClose,
  }: LoreStoryProps = $props();

  const cards = $derived(toStoryCards(chapter, next));

  let position = $state(0);
  let swipeStart: number | null = null;
  let hasSwiped = false;
  let hasCompleted = false;
  let frame = $state<HTMLElement>();
  let body = $state<HTMLElement>();

  const index = $derived(Math.min(position, cards.length - 1));
  const card = $derived(cards.at(index));

  const isRtl = () => document.documentElement.dir === "rtl";

  function step(delta: number) {
    if (delta === 0) return;

    if (index + delta >= cards.length) {
      onClose();
      return;
    }

    position = Math.max(0, index + delta);
    if (body) body.scrollTop = 0;

    if (position === cards.length - 1 && !hasCompleted) {
      hasCompleted = true;
      onComplete();
    }
  }

  function onKeyDown(event: KeyboardEvent) {
    event.stopPropagation();

    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }

    const delta = toStoryStep(event.key, isRtl());
    if (delta === 0) return;

    event.preventDefault();
    step(delta);
  }

  function onTap(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (hasSwiped || !frame || target.closest("button, a")) return;

    const { left, width } = frame.getBoundingClientRect();
    const fromLeft = (event.clientX - left) / (width || 1);
    const fromStart = isRtl() ? 1 - fromLeft : fromLeft;

    step(fromStart < BACK_ZONE ? -1 : 1);
  }

  function onPointerDown(event: PointerEvent) {
    hasSwiped = false;
    swipeStart = event.pointerType === "mouse" ? null : event.clientX;
  }

  function onPointerUp(event: PointerEvent) {
    if (swipeStart === null) return;

    const distance = event.clientX - swipeStart;
    swipeStart = null;
    if (Math.abs(distance) < SWIPE_DISTANCE) return;

    hasSwiped = true;
    const isForward = isRtl() ? distance > 0 : distance < 0;
    step(isForward ? 1 : -1);
  }

  const modal = (element: HTMLDialogElement) => {
    if (typeof element.showModal === "function") {
      element.showModal();
    } else {
      element.open = true;
    }
    element.focus();

    const offKeyDown = on(element, "keydown", onKeyDown);
    const offTap = on(element, "click", onTap);
    const offDown = on(element, "pointerdown", onPointerDown);
    const offUp = on(element, "pointerup", onPointerUp);

    return () => {
      offKeyDown();
      offTap();
      offDown();
      offUp();
    };
  };
</script>

<dialog
  class="trakt-lore-story"
  aria-label={m.label_lore_story({ title: chapter.title })}
  tabindex="-1"
  oncancel={(event) => {
    event.preventDefault();
    onClose();
  }}
  {@attach modal}
>
  <div class="story-frame" bind:this={frame}>
    <div
      class="story-art"
      style:--lore-cover-position="{toCoverPosition(index)}%"
    >
      <CrossOriginImage src={image} alt="" />
    </div>

    <div class="story-top">
      <div class="story-progress" aria-hidden="true">
        {#each cards as item, itemIndex (item.key)}
          <span class:is-done={itemIndex <= index}></span>
        {/each}
      </div>
      <div class="story-header">
        <p class="bold ellipsis">{chapter.title}</p>
        <span class="story-control">
          <ActionButton
            label={m.button_label_lore_close_story()}
            style="ghost"
            onclick={onClose}
          >
            <CloseIcon />
          </ActionButton>
        </span>
      </div>
    </div>

    <div class="story-body" aria-live="polite" bind:this={body}>
      {#key card?.key}
        <div class="story-card" data-variant={card?.kind}>
          {#if card?.kind === "intro"}
            {#if toFormLabel(card.chapter.form)}
              <p class="story-eyebrow small">
                {toFormLabel(card.chapter.form)}
              </p>
            {/if}
            <h2 dir="auto">{card.chapter.title}</h2>
            <p dir="auto">
              {card.chapter.teaser ?? toEntriesLabel(card.chapter.entryCount)}
            </p>
          {:else if card?.kind === "entry"}
            {#if chapter.form === "readings"}
              <p class="story-eyebrow small">
                {m.text_lore_reading({ number: index })}
              </p>
            {/if}
            {#if card.entry.when}
              <p class="story-eyebrow small">{card.entry.when}</p>
            {/if}
            <h2 dir="auto">{card.entry.title}</h2>
            {#if chapter.form === "compare" && card.entry.inSource}
              <p class="story-eyebrow small">{toSourceLabel(source)}</p>
              <p class="story-source" dir="auto">{card.entry.inSource}</p>
              <p class="story-eyebrow small">{m.text_lore_on_screen()}</p>
            {/if}
            <p dir="auto">{card.entry.text}</p>
          {:else if card?.kind === "next"}
            <p class="story-eyebrow small">{m.text_lore_next()}</p>
            <h2 dir="auto">{card.chapter.title}</h2>
            <p dir="auto">
              {card.chapter.teaser ?? toEntriesLabel(card.chapter.entryCount)}
            </p>
            <Button
              label={m.button_text_lore_keep_going()}
              style="outline"
              color="default"
              text="none"
              onclick={() => onNextChapter(card.chapter.key)}
            >
              {m.button_text_lore_keep_going()}
            </Button>
          {:else}
            <p class="story-eyebrow small">{m.text_lore_the_end()}</p>
            <h2>{m.header_lore_last_one()}</h2>
            <p>{m.text_lore_all_in_list()}</p>
            <Button
              label={m.button_text_lore_back_to_list()}
              style="outline"
              color="default"
              text="none"
              onclick={onAllChapters}
            >
              {m.button_text_lore_back_to_list()}
            </Button>
          {/if}
        </div>
      {/key}
    </div>

    <div class="story-footer">
      <span class="story-control story-arrow" data-side="previous">
        <ActionButton
          label={m.button_label_lore_previous_card()}
          style="ghost"
          disabled={index === 0}
          onclick={() => step(-1)}
        >
          <CaretLeftIcon />
        </ActionButton>
      </span>
      <span class="small story-counter">
        {m.text_lore_card_position({
          current: index + 1,
          total: cards.length,
        })}
      </span>
      <span class="story-control story-arrow" data-side="next">
        <ActionButton
          label={m.button_label_lore_next_card()}
          style="ghost"
          onclick={() => step(1)}
        >
          <CaretRightIcon />
        </ActionButton>
      </span>
    </div>
  </div>
</dialog>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-lore-story {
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

    &::backdrop {
      background: color-mix(in srgb, var(--shade-940) 90%, transparent);
    }

    .story-frame {
      position: relative;
      display: flex;
      flex-direction: column;
      box-sizing: border-box;
      height: 100%;
      margin-inline: auto;
      padding: var(--ni-12) var(--ni-16)
        calc(var(--ni-12) + env(safe-area-inset-bottom, 0px));
      padding-top: calc(var(--ni-12) + env(safe-area-inset-top, 0px));
      overflow: hidden;
      width: min(calc(var(--ni-292) * 2), 100%);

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

      :global(img) {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: var(--lore-cover-position) 30%;
      }

      &::after {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(
          180deg,
          color-mix(in srgb, var(--shade-940) 70%, transparent),
          color-mix(in srgb, var(--shade-940) 25%, transparent) 22%,
          color-mix(in srgb, var(--shade-940) 60%, transparent) 50%,
          color-mix(in srgb, var(--shade-940) 90%, transparent) 72%,
          var(--shade-940) 94%
        );
      }
    }

    .story-top,
    .story-body,
    .story-footer {
      position: relative;
    }

    .story-progress {
      display: flex;
      gap: var(--ni-4);

      span {
        flex: 1;
        height: var(--ni-3);
        border-radius: var(--ni-2);
        background: color-mix(in srgb, var(--shade-10) 28%, transparent);

        &.is-done {
          background: var(--shade-10);
        }
      }
    }

    .story-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--gap-s);
      padding-block-start: var(--ni-8);

      p {
        min-width: 0;
      }
    }

    .story-control :global(.trakt-action-button) {
      --button-size: var(--ni-44);
      min-width: var(--ni-44);
      min-height: var(--ni-44);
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

      h2 {
        font-size: min(var(--ni-28), 10vw);
        line-height: 1.15;
        text-wrap: balance;
        hyphens: auto;
        hyphenate-limit-chars: 14 6 6;
      }

      p {
        margin: 0;
        font-size: var(--font-size-title);
        line-height: 1.5;
        text-wrap: pretty;
      }

      .story-eyebrow {
        font-size: var(--font-size-text);
        color: var(--shade-300);
        margin-block-end: calc(-1 * var(--ni-8));
      }

      .story-source {
        color: var(--shade-300);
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

    .story-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--gap-s);
    }

    .story-counter {
      font-variant-numeric: tabular-nums;
      color: var(--shade-300);
    }

    .story-arrow :global(svg) {
      width: var(--ni-20);
      height: var(--ni-20);
    }

    .story-arrow :global(.trakt-action-button[disabled]) {
      opacity: 0.35;
    }

    .story-arrow:dir(rtl) :global(svg) {
      transform: scaleX(-1);
    }
  }

  @keyframes story-card-in {
    from {
      opacity: 0;
      translate: 0 var(--ni-8);
    }
  }
</style>
