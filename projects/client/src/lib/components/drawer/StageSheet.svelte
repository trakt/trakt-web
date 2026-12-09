<script lang="ts">
  import { shortcut } from "@svelte-put/shortcut";
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import CloseIcon from "$lib/components/icons/CloseIcon.svelte";
  import { languageTag } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { DpadNavigationType } from "$lib/features/navigation/models/DpadNavigationType";
  import { useMotionDuration } from "$lib/stores/css/useMotionDuration.ts";
  import { toHumanNumber } from "$lib/utils/formatting/number/toHumanNumber.ts";
  import { time } from "$lib/utils/timing/time.ts";
  import { onMount } from "svelte";
  import { lockPageScroll } from "./_internal/lockPageScroll.ts";
  import { trapFocus } from "./_internal/trapFocus.ts";
  import { stageSheetMotion } from "./_internal/stageSheetMotion.ts";
  import type { StageSheetProps } from "./_internal/StageSheetProps.ts";
  import { useDrawerPortal } from "./_internal/useDrawerPortal";
  import { isTopmostDrawer } from "./isTopmostDrawer.ts";

  const {
    children,
    onClose,
    onDismiss = onClose,
    title,
    count,
    badge,
    actions,
    footer,
    metaInfo,
    onOpened,
    variant = "default",
    hero,
    heading,
    pinned,
    chip,
    controls,
    scrollResetKey,
  }: StageSheetProps = $props();

  const titleId = $props.id();

  const motionDuration = useMotionDuration();
  const enterDuration = $derived($motionDuration(time.seconds(0.26)));
  const exitDuration = $derived($motionDuration(time.seconds(0.2)));

  const { portal } = $derived(useDrawerPortal({ hasAutoClose: true, onClose }));

  let isOpening = false;
  let stageElement = $state<HTMLElement | null>(null);
  let sheetElement = $state<HTMLElement | null>(null);
  let scrollElement = $state<HTMLElement | null>(null);
  let heroElement = $state<HTMLElement | null>(null);
  let isPinned = $state(false);

  const HERO_CLEARANCE = 50;

  let bodyElement = $state<HTMLElement | null>(null);
  let hasSettled = false;

  const swapDuration = $derived($motionDuration(time.seconds(0.24)));

  /*
    A part every tab shares (Insights' ring, title and scale) is marked still
    and keeps its place through a swap: the ease runs on what is around it.
    A `display: contents` box draws nothing, so the ease reaches its children.
  */
  const STILL = "[data-stage-still]";

  const toSwapTargets = (element: Element): Element[] => {
    if (element.matches(STILL)) return [];

    const isBox = getComputedStyle(element).display !== "contents";
    if (isBox && !element.querySelector(STILL)) return [element];

    return [...element.children].flatMap(toSwapTargets);
  };

  const toSwapRoots = (body: HTMLElement | null): Element[] => {
    if (!body) return [];

    const marked = body.querySelector("[data-stage-swap]");
    return marked ? [marked] : toSwapTargets(body);
  };

  const easeInBody = () => {
    if (!hasSettled || swapDuration === 0) {
      return;
    }

    toSwapRoots(bodyElement).forEach((target) =>
      target.animate(
        [
          { opacity: 0, transform: "translateY(0.5rem)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: swapDuration, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      ),
    );
  };

  const resetScroll = (_key: unknown) => {
    scrollElement?.scrollTo({ top: 0 });
    easeInBody();
    hasSettled = true;
  };

  $effect(() => resetScroll(scrollResetKey));

  $effect(() => {
    if (!scrollElement || !heroElement) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => (isPinned = !entry.isIntersecting),
      { root: scrollElement, rootMargin: `-${HERO_CLEARANCE}px 0px 0px 0px` },
    );
    observer.observe(heroElement);

    return () => observer.disconnect();
  });

  const closeOnEscape = () => {
    if (!stageElement || !isTopmostDrawer(stageElement)) {
      return;
    }

    onDismiss();
  };

  let isPressOnBackdrop = false;

  const trackPress = (event: PointerEvent) => {
    isPressOnBackdrop = event.target === stageElement;
  };

  const closeOnBackdrop = (event: MouseEvent) => {
    if (!isPressOnBackdrop || event.target !== stageElement) {
      return;
    }

    onDismiss();
  };

  onMount(() => {
    if (!isOpening) {
      onOpened?.();
    }

    const previouslyFocused = document.activeElement;
    sheetElement?.focus({ preventScroll: true });
    const unlockPage = lockPageScroll();

    return () => {
      unlockPage();
      if (previouslyFocused instanceof HTMLElement) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  });
</script>

<svelte:window
  use:shortcut={{
    trigger: {
      key: "Escape",
      callback: closeOnEscape,
    },
  }}
/>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div
  bind:this={stageElement}
  class="trakt-stage-sheet"
  use:portal
  in:stageSheetMotion|global={{ duration: enterDuration }}
  out:stageSheetMotion|global={{ duration: exitDuration, isExit: true }}
  onpointerdown={trackPress}
  onclick={closeOnBackdrop}
  onintrostart={() => (isOpening = true)}
  onintroend={() => {
    isOpening = false;
    onOpened?.();
  }}
>
  <div
    bind:this={sheetElement}
    class="stage-sheet"
    data-variant={variant}
    data-has-hero={!!hero}
    data-pinned={isPinned}
    data-frame={pinned ? "fixed" : "fit"}
    role="dialog"
    aria-modal="true"
    aria-labelledby={title ? titleId : undefined}
    tabindex="-1"
    use:trapFocus
  >
    <div class="stage-sheet-close">
      <ActionButton
        onclick={onDismiss}
        label={m.button_label_close()}
        style="quiet"
        navigationType={DpadNavigationType.Item}
      >
        <CloseIcon />
      </ActionButton>
    </div>

    <div bind:this={scrollElement} class="stage-sheet-scroll">
      <header bind:this={heroElement} class="stage-sheet-header">
        {#if hero}
          <div class="stage-sheet-hero" aria-hidden="true">
            <CrossOriginImage src={hero.src} alt={hero.alt} loading="eager" />
          </div>
        {/if}

        <div class="stage-sheet-heading">
          {#if title}
            <p id={titleId} class="stage-sheet-label">
              <span class="stage-sheet-label-text ellipsis">{title}</span>
              {#if count}
                <span class="stage-sheet-label-count">
                  {toHumanNumber(count, languageTag())}
                </span>
              {/if}
            </p>
          {/if}
          {#if heading}
            <h2 class="stage-sheet-title">{heading}</h2>
          {/if}
        </div>
      </header>

      {#if hero && (heading || pinned || controls)}
        <div class="stage-sheet-pinned" data-pinned={isPinned}>
          {#if heading}
            <div class="stage-sheet-compact" aria-hidden={!isPinned}>
              <p class="stage-sheet-compact-title ellipsis">{heading}</p>
              {@render chip?.()}
              {#if isPinned}
                <div class="stage-sheet-compact-controls">
                  {@render controls?.()}
                </div>
              {/if}
            </div>
          {/if}
          {@render pinned?.()}
          {#if controls && !isPinned}
            <div class="stage-sheet-controls">
              {@render controls()}
            </div>
          {/if}
        </div>
      {/if}

      {#if badge || actions || metaInfo}
        <div class="stage-sheet-toolbar">
          {#if metaInfo}
            <div class="stage-sheet-meta">
              {#if typeof metaInfo === "string"}
                <p class="bold ellipsis">{metaInfo}</p>
              {:else}
                {@render metaInfo()}
              {/if}
            </div>
          {/if}
          <div class="stage-sheet-badge">{@render badge?.()}</div>
          <div class="stage-sheet-actions">{@render actions?.()}</div>
        </div>
      {/if}

      <div bind:this={bodyElement} class="stage-sheet-body">
        {@render children()}
      </div>

      {#if footer}
        <div class="stage-sheet-footer">
          {@render footer()}
        </div>
      {/if}
    </div>

    <div class="stage-sheet-thumb" aria-hidden="true"></div>
    <div class="stage-sheet-fade" aria-hidden="true"></div>
  </div>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;
  @use "../../sections/summary/components/header-kit/backdropDissolve" as dissolve;

  .trakt-stage-sheet {
    --stage-sheet-width: clamp(60rem, 63.5vw, 85rem);
    --stage-sheet-height: clamp(47.5rem, 88dvh, 67.5rem);
    --stage-sheet-padding: var(--ni-32);
    --stage-sheet-pinned-padding: var(--ni-16) var(--ni-32);
    --stage-sheet-radius: var(--ni-28);
    /*
      The photo gives way first on a short window (a 14" laptop's browser is
      about 860px tall): it holds 250px from roughly 950px up, and shrinks
      toward 160px below that so the content fits without scrolling.
    */
    --stage-sheet-hero-height: clamp(
      10rem,
      calc(100dvh - 43.75rem),
      max(15.625rem, 24dvh)
    );
    --stage-sheet-page-margin: var(--ni-32);
    --stage-sheet-tint: var(--color-drawer-background);
    --stage-sheet-pinned-duration: 200ms;
    --stage-sheet-sticky-offset: 7.5rem;
    --stage-sheet-frame-max: min(
      var(--stage-sheet-height),
      calc(100dvh - 2 * var(--stage-sheet-page-margin))
    );

    position: fixed;
    inset: 0;
    z-index: var(--layer-menu);

    display: grid;
    place-items: center;

    box-sizing: border-box;
    padding: var(--stage-sheet-page-margin);
    overflow: hidden;

    @include for-tablet-lg-and-below {
      --stage-sheet-width: 47.5rem;
      --stage-sheet-height: 60rem;
      --stage-sheet-padding: var(--ni-28);
      --stage-sheet-pinned-padding: var(--ni-14) var(--ni-28);
      --stage-sheet-radius: var(--border-radius-xl);
      --stage-sheet-hero-height: clamp(
        10rem,
        calc(100dvh - 35.625rem),
        13.75rem
      );
    }

    @media (prefers-reduced-motion: reduce) {
      --stage-sheet-pinned-duration: 0ms;
    }
  }

  .stage-sheet {
    position: relative;
    isolation: isolate;

    display: flex;
    flex-direction: column;

    box-sizing: border-box;
    inline-size: min(var(--stage-sheet-width), 100%);
    block-size: fit-content;
    max-block-size: var(--stage-sheet-frame-max);
    min-block-size: 0;
    overflow: clip;
    timeline-scope: --stage-sheet-scroll;

    background:
      linear-gradient(var(--stage-sheet-tint), var(--stage-sheet-tint)),
      var(--color-background);
    border-radius: var(--stage-sheet-radius);
    box-shadow: var(--shadow-dialog);
    outline: none;

    &[data-frame="fixed"] {
      block-size: var(--stage-sheet-frame-max);
    }

    &::after {
      --header-stroke-fade: 400%;

      @include dissolve.masthead-stroke;
    }

    &[data-variant="vip"]::before {
      content: "";
      position: absolute;
      inset: 0;
      z-index: var(--layer-background);
      background: var(--background-vip-drawer);
    }
  }

  .stage-sheet-scroll {
    --list-label-color: var(--color-text-secondary);

    position: relative;

    flex: 1 1 auto;
    min-block-size: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
    scroll-timeline: --stage-sheet-scroll block;
  }

  .stage-sheet-thumb {
    position: absolute;
    inset-block: var(--stage-sheet-radius);
    inset-inline-end: var(--ni-4);
    z-index: calc(var(--layer-floating) + 1);

    inline-size: var(--ni-4);
    pointer-events: none;
    opacity: 0;

    &::after {
      content: "";
      position: absolute;
      inset-inline: 0;
      inset-block-start: 0;

      block-size: 18%;
      border-radius: var(--border-radius-pill);
      background: color-mix(in srgb, var(--color-foreground) 28%, transparent);
    }

    @supports (animation-timeline: scroll()) {
      animation: stage-sheet-thumb-show linear both;
      animation-timeline: --stage-sheet-scroll;

      &::after {
        animation: stage-sheet-thumb-travel linear both;
        animation-timeline: --stage-sheet-scroll;
      }
    }
  }

  @keyframes stage-sheet-thumb-show {
    from,
    to {
      opacity: 1;
    }
  }

  @keyframes stage-sheet-thumb-travel {
    from {
      inset-block-start: 0;
    }

    to {
      inset-block-start: 82%;
    }
  }

  .stage-sheet-fade {
    position: absolute;
    inset-inline: 0;
    inset-block-end: 0;
    z-index: var(--layer-raised);

    block-size: var(--ni-48);
    pointer-events: none;

    background:
      linear-gradient(transparent, var(--stage-sheet-tint)),
      linear-gradient(transparent, var(--color-background));
  }

  .stage-sheet-header {
    position: relative;

    display: flex;
    align-items: flex-end;

    box-sizing: border-box;
    min-block-size: var(--ni-72);
    padding-inline: var(--stage-sheet-padding);
    padding-block-start: var(--ni-8);
  }

  .stage-sheet[data-has-hero="true"] .stage-sheet-header {
    block-size: var(--stage-sheet-hero-height);
    padding-block-end: var(--ni-16);
  }

  .stage-sheet-hero {
    position: absolute;
    inset: 0;
    z-index: var(--layer-background);
    overflow: hidden;
    mask-image: linear-gradient(180deg, black 45%, transparent 100%);

    :global(img) {
      inline-size: 100%;
      block-size: 100%;
      object-fit: cover;
      object-position: 50% 25%;
    }

    &::after {
      content: "";
      position: absolute;
      inset: 0;

      background: linear-gradient(
        180deg,
        color-mix(in srgb, var(--shade-900) 20%, transparent) 0%,
        transparent 30%
      );
    }
  }

  .stage-sheet-heading {
    position: relative;

    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    gap: var(--gap-xs);

    flex: 1;
    min-inline-size: 0;
    min-block-size: var(--ni-44);
  }

  .stage-sheet-label {
    display: flex;
    align-items: center;
    gap: var(--gap-xs);
    min-inline-size: 0;

    font-size: var(--font-size-overlay-label);
    font-weight: 700;
    line-height: var(--ni-16);
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--color-text-primary);
  }

  .stage-sheet-label-text {
    min-inline-size: 0;
    font: inherit;
    letter-spacing: inherit;
    color: inherit;
  }

  .stage-sheet-label-count {
    flex-shrink: 0;

    font: inherit;
    letter-spacing: inherit;
    color: var(--color-text-secondary);
    font-variant-numeric: tabular-nums;

    &::before {
      content: "· ";
    }
  }

  .stage-sheet-title {
    margin: 0;

    font-size: 2.125rem;
    font-weight: 800;
    line-height: 1.12;
    color: var(--color-text-primary);
    text-wrap: balance;
  }

  .stage-sheet-close {
    position: absolute;
    inset-block-start: var(--ni-16);
    inset-inline-end: var(--ni-16);
    z-index: calc(var(--layer-floating) + 1);

    display: flex;
    align-items: center;
    justify-content: center;

    inline-size: var(--ni-40);
    block-size: var(--ni-40);

    border-radius: var(--border-radius-pill);
    background: color-mix(in srgb, var(--shade-900) 60%, transparent);
    backdrop-filter: blur(var(--ni-8));

    :global(.trakt-action-button) {
      --button-size: var(--ni-40);
      --color-quiet-foreground: var(--shade-10);
    }

    :global(svg) {
      inline-size: var(--ni-16);
      block-size: var(--ni-16);
    }
  }

  .stage-sheet-pinned {
    position: sticky;
    inset-block-start: 0;
    z-index: var(--layer-floating);

    box-sizing: border-box;
    padding: var(--stage-sheet-pinned-padding);

    background: transparent;
    box-shadow: none;
    border-block-end: var(--ni-1) solid transparent;
    transition:
      background-color var(--stage-sheet-pinned-duration) ease,
      box-shadow var(--stage-sheet-pinned-duration) ease,
      border-color var(--stage-sheet-pinned-duration) ease;

    &[data-pinned="true"] {
      background-color: color-mix(
        in srgb,
        var(--color-background) 92%,
        transparent
      );
      backdrop-filter: blur(var(--ni-16));
      border-color: var(--color-hairline);
      box-shadow: 0 var(--ni-8) var(--ni-24)
        color-mix(in srgb, var(--color-shadow) 25%, transparent);
    }
  }

  .stage-sheet-compact {
    display: flex;
    align-items: center;
    gap: var(--gap-s);

    block-size: 0;
    padding-inline-end: var(--ni-56);
    overflow: hidden;
    opacity: 0;
    transition:
      block-size var(--stage-sheet-pinned-duration) ease,
      opacity var(--stage-sheet-pinned-duration) ease;

    .stage-sheet-pinned[data-pinned="true"] & {
      block-size: var(--ni-40);
      opacity: 1;
    }
  }

  .stage-sheet-compact-controls {
    display: flex;
    align-items: center;
    flex-shrink: 0;
    gap: var(--gap-xs);
    margin-inline-start: auto;

    &:empty {
      display: none;
    }
  }

  .stage-sheet-controls {
    display: flex;
    align-items: center;
    gap: var(--gap-xs);
    padding-inline-end: var(--ni-56);
  }

  .stage-sheet-compact-title {
    flex: 0 1 auto;
    min-inline-size: 0;

    font-size: 1.0625rem;
    font-weight: 800;
    line-height: var(--ni-40);
    color: var(--color-text-primary);
  }

  .stage-sheet-pinned :global(.trakt-tabs-root) {
    gap: 0;
  }

  .stage-sheet-pinned :global(.trakt-tab-content) {
    display: none;
  }

  .stage-sheet-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--gap-s);

    padding-inline: var(--stage-sheet-padding);
    padding-block-start: var(--gap-xs);

    &:has(.stage-sheet-badge:empty):has(.stage-sheet-actions:empty)
      .stage-sheet-meta {
      flex: 1;
    }
  }

  .stage-sheet-meta {
    display: flex;
    min-inline-size: 0;
    color: var(--color-text-secondary);
    font-size: var(--font-size-text);
  }

  .stage-sheet-badge {
    display: flex;
    align-items: center;
    flex: 1;
    min-inline-size: 0;

    &:empty {
      display: none;
    }
  }

  .stage-sheet-actions {
    display: flex;
    align-items: center;
    gap: var(--gap-xs);
    margin-inline-start: auto;

    &:empty {
      display: none;
    }
  }

  .stage-sheet-body {
    container-type: inline-size;
    container-name: stage-sheet;
    --drawer-padding: var(--stage-sheet-padding);

    display: flex;
    flex-direction: column;
    gap: var(--gap-m);

    box-sizing: border-box;
    padding: var(--ni-16) var(--stage-sheet-padding)
      var(--ni-48);
  }

  .stage-sheet-footer {
    padding: var(--ni-16) var(--stage-sheet-padding);
    border-top: var(--border-thickness-xxs) solid var(--color-drawer-border);
  }
</style>
