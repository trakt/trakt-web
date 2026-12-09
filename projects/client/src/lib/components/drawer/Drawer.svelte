<script lang="ts">
  import { shortcut } from "@svelte-put/shortcut";
  import { languageTag } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import { DpadNavigationType } from "$lib/features/navigation/models/DpadNavigationType";
  import { navigationTrap } from "$lib/features/navigation/navigationTrap";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import { useMotionDuration } from "$lib/stores/css/useMotionDuration.ts";
  import { appendClassList } from "$lib/utils/actions/appendClassList";
  import { toHumanNumber } from "$lib/utils/formatting/number/toHumanNumber.ts";
  import { writable } from "$lib/utils/store/WritableSubject";
  import { time } from "$lib/utils/timing/time.ts";
  import { slideEdge } from "$lib/utils/transitions/slideEdge.ts";
  import { onMount, type Snippet } from "svelte";
  import { cubicIn } from "svelte/easing";
  import ActionButton from "../buttons/ActionButton.svelte";
  import CloseIcon from "../icons/CloseIcon.svelte";
  import type { ListDrilldownProps } from "../lists/section-list/models/ListDrilldownProps";
  import DrawerDrilldownTitle from "./_internal/DrawerDrilldownTitle.svelte";
  import { useDrawerHistoryTrap } from "./_internal/useDrawerHistoryTrap.ts";
  import { useDrawerPortal } from "./_internal/useDrawerPortal";
  import { verticalDrag } from "./_internal/verticalDrag";
  import { isTopmostDrawer } from "./isTopmostDrawer.ts";

  const drawerClass = "trakt-drawer";
  const HEADER_OVERLAY_FADE_DISTANCE = 16;

  type DrawerProps = {
    children: Snippet;
    onClose: () => void;
    onDismiss?: () => void;
    title?: string;
    // Replaces the title row with free content, e.g. a two-line menu header.
    headerContent?: Snippet;
    count?: number;
    dismissal?: "auto" | "escape-only" | "manual";
    trapSelector?: string;
    // tall: the normal desktop width, but a full-height sheet on phones, so
    // content that changes in place never resizes the sheet.
    size?: "normal" | "medium" | "large" | "auto" | "tall";
    badge?: Snippet;
    leading?: Snippet;
    actions?: Snippet;
    footer?: Snippet;
    footerDivider?: "solid" | "fading";
    background?: Snippet;
    metaInfo?: string | Snippet;
    onOpened?: () => void;
    classList?: string;
    variant?: "default" | "vip";
    drilldown?: ListDrilldownProps;
    headerVariant?: "default" | "overlay";
    headerSurface?: "frosted" | "none";
    // Raise this drawer (and its underlay) above a base-layer drawer, so a
    // drawer stacked on top of another still closes on outside tap.
    elevated?: boolean;
  };

  const {
    children,
    onClose,
    onDismiss = onClose,
    title,
    headerContent,
    count,
    dismissal = "auto",
    trapSelector,
    size = "normal",
    badge,
    leading,
    actions,
    footer,
    footerDivider = "solid",
    background,
    metaInfo,
    onOpened,
    classList = "",
    variant = "default",
    drilldown,
    headerVariant = "default",
    headerSurface = "frosted",
    elevated = false,
  }: DrawerProps = $props();

  const isMobile = useMedia(WellKnownMediaQuery.mobile);
  const slideAxis = $derived($isMobile ? "y" : "x");

  let isClosedByBrowser = $state(false);

  useDrawerHistoryTrap({
    isEnabled: () => $isMobile && dismissal !== "manual",
    isPresent: () => drawerElement?.dataset.present !== "false",
    onPop: () => onDismiss(),
    onBrowserTransition: () => (isClosedByBrowser = true),
    onKept: () => (isClosedByBrowser = false),
  });

  const { portal } = $derived(
    useDrawerPortal({ hasAutoClose: dismissal === "auto", onClose, elevated }),
  );

  const trap = $derived((element: HTMLElement) => {
    if (trapSelector) {
      return navigationTrap(element, trapSelector);
    }
  });

  const isOpening = writable(false);
  const motionDuration = useMotionDuration();
  const slideInDuration = $derived($motionDuration(time.seconds(0.26)));
  const slideOutDuration = $derived($motionDuration(time.seconds(0.2)));

  const isHeaderOnMedia = $derived(headerSurface === "none");

  let headerOverlayOpacity = $state(0);
  let drawerElement = $state<HTMLElement | null>(null);

  const shareWidthWithDrawerBelow = (element: HTMLElement) => {
    const drawers = [
      ...document.querySelectorAll<HTMLElement>(".trakt-drawer"),
    ];
    const index = drawers.indexOf(element);
    const below = index > 0 ? drawers.at(index - 1) : undefined;
    if (!below) return;

    below.style.setProperty(
      "--drawer-stack-top-width",
      `${element.offsetWidth}px`,
    );
  };

  const markPresence = (isPresent: boolean) => {
    if (!drawerElement) return;

    drawerElement.dataset.present = String(isPresent);
    if (isPresent) shareWidthWithDrawerBelow(drawerElement);
  };

  const closeOnEscape = () => {
    if (dismissal === "manual") {
      return;
    }

    if (!drawerElement || !isTopmostDrawer(drawerElement)) {
      return;
    }

    onDismiss();
  };

  const updateHeaderOverlay = (event: Event) => {
    if (headerVariant !== "overlay") {
      return;
    }

    const target = event.currentTarget;
    if (!(target instanceof HTMLElement)) {
      return;
    }

    headerOverlayOpacity = Math.min(
      target.scrollTop / HEADER_OVERLAY_FADE_DISTANCE,
      1,
    );
  };

  onMount(() => {
    if ($isOpening) {
      return;
    }

    onOpened?.();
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

<div
  bind:this={drawerElement}
  class={drawerClass}
  data-size={size}
  data-elevated={elevated}
  class:is-closed-by-browser={isClosedByBrowser}
  data-header-variant={headerVariant}
  data-header-surface={headerSurface}
  style:--drawer-header-overlay-opacity={headerOverlayOpacity}
  style:--drawer-slide-in-duration="{slideInDuration}ms"
  style:--drawer-slide-out-duration="{slideOutDuration}ms"
  in:slideEdge={{
    duration: slideInDuration,
    axis: slideAxis,
    overshoot: "var(--ni-36)",
  }}
  out:slideEdge={{
    duration: isClosedByBrowser ? 0 : slideOutDuration,
    axis: slideAxis,
    easing: cubicIn,
    overshoot: "var(--ni-36)",
  }}
  use:portal
  use:trap
  use:appendClassList={classList}
  onintrostart={() => {
    isOpening.set(true);
    markPresence(true);
  }}
  onoutrostart={() => {
    markPresence(false);
  }}
  onintroend={() => {
    isOpening.set(false);
    onOpened?.();
  }}
>
  {#if variant === "vip"}
    <div class="trakt-drawer-vip-background"></div>
  {/if}

  {#if background}
    <div class="trakt-drawer-background" aria-hidden="true">
      {@render background()}
    </div>
  {/if}

  <RenderFor audience="all" device={["mobile"]}>
    <div
      class="trakt-drawer-drag-handle"
      use:verticalDrag={{
        onClose,
        parentClass: drawerClass,
        fullscreenClass: "is-fullscreen",
        dragClass: "is-dragging",
        offsetVariable: "--drag-offset",
      }}
    >
      <div class="drag-indicator"></div>
    </div>
  </RenderFor>

  <div
    class="trakt-drawer-header"
    class:has-title={!!title}
    class:has-heading={!!headerContent}
    data-dpad-navigation={DpadNavigationType.List}
  >
    {#if leading}
      <div class="trakt-drawer-leading">
        {@render leading()}
      </div>
    {/if}

    {#if headerContent}
      <div class="trakt-drawer-heading">
        {@render headerContent()}
      </div>
    {:else if title}
      <div class="trakt-drawer-title-container">
        <div class="title-line">
          {#if drilldown}
            <DrawerDrilldownTitle {title} {drilldown} />
          {:else}
            <h2 class="title-text ellipsis">{title}</h2>
          {/if}

          {#if count}
            <span class="title-count">
              {toHumanNumber(count, languageTag())}
            </span>
          {/if}
        </div>
        {@render badge?.()}
      </div>
    {/if}

    <div class="trakt-drawer-actions">
      {@render actions?.()}

      <div class="trakt-drawer-close">
        <ActionButton
          onclick={onDismiss}
          label={m.button_label_close()}
          style="quiet"
          navigationType={DpadNavigationType.Item}
          --color-quiet-foreground={isHeaderOnMedia
            ? "var(--shade-10)"
            : headerVariant === "overlay"
              ? "var(--color-text-primary)"
              : "var(--color-text-secondary)"}
        >
          <CloseIcon />
        </ActionButton>
      </div>
    </div>

    {#if title && metaInfo}
      <div class="title-subtitle">
        {#if typeof metaInfo === "string"}
          <p class="bold ellipsis">{metaInfo}</p>
        {:else}
          {@render metaInfo()}
        {/if}
      </div>
    {/if}
  </div>

  <div class="trakt-drawer-content" onscroll={updateHeaderOverlay}>
    {@render children()}
  </div>

  {#if footer}
    <div class="trakt-drawer-footer" data-divider={footerDivider}>
      {@render footer()}
    </div>
  {/if}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-drawer {
    --drawer-size: var(--drawer-width, var(--ni-380));
    --drawer-padding: var(--ni-16);
    --drawer-gap: var(--gap-m);
    --drawer-border-radius: var(--border-radius-xl);
    --drawer-edge-bleed: var(--border-thickness-xxs);
    --drawer-stack-scale: 0.95;
    --drawer-slide-in-ease: cubic-bezier(0.33, 1, 0.68, 1);
    --drawer-slide-out-ease: cubic-bezier(0.32, 0, 0.67, 0);
    --drawer-header-padding-end: calc(
      var(--layout-distance-side) + var(--drawer-edge-bleed)
    );
    --drawer-header-overlay-height: calc(
      var(--drawer-padding) * 2 + var(--ni-48)
    );
    --drawer-header-overlay-opacity: 0;
    --drawer-header-row-height: var(--ni-44);

    touch-action: none;

    z-index: var(--layer-menu);
    position: fixed;
    box-sizing: border-box;

    // Stacked above a base-layer drawer; its underlay (layer-menu + 2) must
    // still sit below it so outside taps land on the underlay, not the drawer.
    &.is-closed-by-browser {
      visibility: hidden;
    }

    &[data-elevated="true"] {
      z-index: calc(var(--layer-menu) + 3);
    }

    top: calc(-1 * var(--drawer-edge-bleed));
    bottom: calc(-1 * var(--drawer-edge-bleed));
    /* A pop-up's scroll lock drops the scrollbar and sets --scrollbar-width on
       the body; absorb it so the drawer stays put. The scrollbar stays on the
       right in RTL too, away from that docked edge. */
    inset-inline-end: calc(
      var(--scrollbar-width, 0px) - var(--drawer-edge-bleed)
    );

    &:dir(rtl) {
      inset-inline-end: calc(-1 * var(--drawer-edge-bleed));
    }

    width: var(--drawer-size);
    padding-top: calc(var(--drawer-padding) + var(--drawer-edge-bleed));
    padding-bottom: calc(
      var(--drawer-padding) + env(safe-area-inset-bottom, 0)
    );

    background: var(--color-drawer-background);

    box-shadow: var(--shadow-dialog);

    display: flex;
    flex-direction: column;
    gap: var(--drawer-gap);

    overflow: hidden;
    border-start-start-radius: var(--drawer-border-radius);
    border-end-start-radius: var(--drawer-border-radius);

    backdrop-filter: blur(var(--ni-12));

    transform-origin: right center;
    transition-property: transform, border-radius;
    transition-duration: var(--drawer-slide-out-duration);
    transition-timing-function: var(--drawer-slide-out-ease);

    &:dir(rtl) {
      transform-origin: left center;
    }

    &::before {
      @include dialog-edge-ring;

      @include for-mobile {
        padding: 0;
        padding-block-start: var(--border-thickness-xxs);
      }
    }

    &[data-header-variant="overlay"][data-header-surface="none"]
      .trakt-drawer-header::before {
      display: none;
    }

    &[data-header-variant="overlay"] {
      gap: 0;
      padding-top: 0;
      padding-bottom: 0;

      .trakt-drawer-header {
        position: absolute;
        z-index: var(--layer-top);
        top: 0;
        inset-inline: 0;
        align-items: flex-start;

        box-sizing: border-box;
        min-height: var(--drawer-header-overlay-height);
        padding-top: calc(var(--drawer-padding) + var(--drawer-edge-bleed));
        padding-bottom: var(--drawer-padding);
        pointer-events: none;

        &::before {
          content: "";
          position: absolute;
          inset: 0;
          z-index: 0;
          pointer-events: none;
          opacity: var(--drawer-header-overlay-opacity);

          background: color-mix(
            in srgb,
            var(--color-drawer-background) 75%,
            transparent
          );
          backdrop-filter: blur(var(--ni-10));
          mask-image: linear-gradient(
            to bottom,
            black 0%,
            color-mix(in srgb, black 99%, transparent) 10%,
            color-mix(in srgb, black 95%, transparent) 20%,
            color-mix(in srgb, black 89%, transparent) 30%,
            color-mix(in srgb, black 81%, transparent) 40%,
            color-mix(in srgb, black 71%, transparent) 50%,
            color-mix(in srgb, black 59%, transparent) 60%,
            color-mix(in srgb, black 45%, transparent) 70%,
            color-mix(in srgb, black 31%, transparent) 80%,
            color-mix(in srgb, black 16%, transparent) 90%,
            transparent 100%
          );
        }

        > * {
          position: relative;
          z-index: 1;
          pointer-events: auto;
        }

        :global(.trakt-action-button) {
          position: relative;
          z-index: 1;
          pointer-events: auto;
        }
      }

      .trakt-drawer-content {
        padding-top: calc(var(--drawer-header-overlay-height) + var(--gap-xs));
        padding-bottom: 0;

        &::after {
          content: "";
          flex: 0 0
            calc(
              var(--drawer-padding) + var(--gap-m) +
                env(safe-area-inset-bottom, 0)
            );
        }
      }
    }

    &[data-size="medium"] {
      --drawer-size: var(--ni-440);
    }

    &[data-size="large"] {
      --drawer-size: var(--ni-480);
    }

    &:has(.trakt-drawer-drag-handle) {
      padding-top: 0;

      &[data-header-variant="overlay"] {
        --drawer-drag-handle-height: calc(var(--ni-18) * 2 + var(--ni-4));

        .trakt-drawer-drag-handle {
          margin-bottom: 0;
        }

        .trakt-drawer-header {
          top: var(--drawer-drag-handle-height);
        }
      }
    }

    @include for-mobile {
      --mobile-drawer-height: var(--drawer-size);
      --drawer-edge-bleed: 0px;
      --drawer-header-padding-end: var(--drawer-padding);

      top: initial;
      inset-inline-start: 0;

      width: initial;
      height: calc(
        var(--mobile-drawer-height) - min(var(--drag-offset, 0px), 0px)
      );
      translate: 0 max(var(--drag-offset, 0px), 0px);

      border-end-start-radius: initial;
      border-start-end-radius: var(--drawer-border-radius);

      &:global(:not(.is-dragging)) {
        transition:
          height var(--transition-increment) ease-in-out,
          translate var(--transition-increment) ease-in-out;
      }

      &[data-size="medium"] {
        --mobile-drawer-height: min(
          max(var(--ni-380), 75dvh),
          calc(100dvh - env(safe-area-inset-top, 0px))
        );
      }

      &:global(.is-fullscreen),
      &[data-size="large"],
      &[data-size="tall"] {
        --mobile-drawer-height: calc(100dvh - env(safe-area-inset-top, 0px));
      }

      &[data-size="auto"] {
        --drawer-size: fit-content;
        max-height: calc(100dvh - env(safe-area-inset-top, 0px));

        &:global(.is-dragging) {
          --drawer-size: var(--initial-height);
        }
      }
    }
  }

  :global(
    .trakt-drawer:not([data-elevated="true"]):has(
        ~ .trakt-drawer[data-elevated="true"][data-present="true"]
      )
  ) {
    transition-duration: var(--drawer-slide-in-duration);
    transition-timing-function: var(--drawer-slide-in-ease);
    transform: translateX(
        calc(
          var(--rtl-sign, 1) *
            (
              var(--drawer-stack-scale) *
                100% - var(--drawer-stack-top-width, 100%) - var(--ni-24)
            )
        )
      )
      scale(var(--drawer-stack-scale));
    border-radius: var(--drawer-border-radius);

    @include for-mobile {
      transform: none;
      border-radius: var(--drawer-border-radius) var(--drawer-border-radius) 0 0;
    }
  }

  .trakt-drawer-drag-handle {
    display: flex;
    justify-content: center;
    touch-action: none;

    margin-bottom: calc(-1 * var(--drawer-gap));
    padding: var(--ni-18) 0;

    .drag-indicator {
      width: var(--ni-36);
      height: var(--ni-4);
      border-radius: var(--ni-2);

      background: var(--color-text-secondary);
    }
  }

  .trakt-drawer-title-container {
    grid-area: title;
    display: flex;
    align-items: center;
    gap: var(--gap-xs);

    min-width: 0;
    min-height: var(--drawer-header-row-height);
  }

  .trakt-drawer-leading {
    grid-area: leading;
    display: flex;
    align-items: center;
    margin-inline-end: var(--gap-xs);
  }

  .title-line {
    display: flex;
    align-items: center;
    gap: var(--gap-xs);
    min-width: 0;

    font-size: var(--font-size-overlay-label);
    font-weight: 700;
    line-height: var(--ni-16);
    letter-spacing: 0.12em;
    text-transform: uppercase;

    .title-text {
      min-width: 0;
      font: inherit;
      letter-spacing: inherit;
      color: var(--color-text-primary);
    }
  }

  .title-count {
    flex-shrink: 0;

    font: inherit;
    letter-spacing: inherit;
    color: var(--color-text-secondary);
    font-variant-numeric: tabular-nums;

    &::before {
      content: "· ";
    }
  }

  /* The quieter line under the title: grey, whatever its snippet colours it. */
  .title-subtitle {
    --list-meta-info-color: var(--color-text-secondary);

    grid-area: subtitle;
    margin-block-start: calc(-1 * var(--ni-8));
    display: flex;
    min-width: 0;
    color: var(--color-text-secondary);
    font-size: var(--font-size-text);

    > :global(*) {
      min-width: 0;
    }

    :global(*) {
      font-size: inherit;
    }
  }

  /*
    Row one is the fixed 44px title row: title, badge and close share one
    centre. A subtitle always takes its own row underneath, in line with the
    title.
  */
  .trakt-drawer-header {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    grid-template-rows: var(--drawer-header-row-height);
    grid-auto-rows: auto;
    grid-template-areas:
      "leading title actions"
      ". subtitle subtitle";
    align-items: center;
    min-height: var(--drawer-header-row-height);
  }

  .trakt-drawer-header.has-heading {
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-rows: auto;
    grid-template-areas: "heading actions";
    min-height: 0;
    align-items: start;

    .trakt-drawer-actions {
      min-height: 0;
    }
  }

  .trakt-drawer-heading {
    grid-area: heading;
    min-width: 0;
  }

  .trakt-drawer-actions {
    grid-area: actions;
    margin-inline-start: var(--gap-xs);
    display: flex;
    align-items: center;
    gap: var(--gap-xs);
    flex-shrink: 0;
    min-height: var(--drawer-header-row-height);

    :global(.trakt-action-button) {
      --button-size: var(--ni-36);
    }
  }

  /*
    Sized to the 12px caps title: a small glyph, its circle only on hover.
    Inset by half the size it lost, so the glyph keeps centring under the
    navbar's 40px filter button.
  */
  .trakt-drawer-close {
    display: flex;
    margin-inline-end: calc((var(--ni-40) - var(--ni-32)) / 2);

    :global(.trakt-action-button) {
      --button-size: var(--ni-32);
    }

    :global(svg) {
      width: var(--ni-16);
      height: var(--ni-16);
    }
  }

  .trakt-drawer-content {
    --list-label-color: var(--color-text-secondary);

    display: flex;
    flex-direction: column;
    flex: 1;
    gap: var(--gap-m);

    box-sizing: border-box;
    min-height: 0;
    overflow-y: auto;
    scrollbar-gutter: stable;
    padding-bottom: var(--ni-8);
    overscroll-behavior: contain;
  }

  .trakt-drawer:has(> .trakt-drawer-content :global(.trakt-drawer-dock)) {
    --drawer-dock-inset: calc(
      var(--gap-xs) + env(safe-area-inset-bottom, 0)
    );

    padding-bottom: 0;

    .trakt-drawer-content {
      padding-bottom: calc(var(--ni-8) + var(--drawer-dock-inset));
    }
  }

  .trakt-drawer-header,
  .trakt-drawer-content {
    padding-inline-start: var(--drawer-padding);
    padding-inline-end: var(--drawer-padding);
  }

  .trakt-drawer-header {
    padding-inline-end: var(--drawer-header-padding-end);
  }

  .trakt-drawer-footer {
    padding-inline: var(--drawer-padding);
    padding-top: var(--ni-16);
    border-top: var(--border-thickness-xxs) solid var(--color-drawer-border);

    &[data-divider="fading"] {
      position: relative;
      border-top: none;

      &::before {
        @include fading-divider(var(--ni-1));
      }
    }
  }

  .trakt-drawer-background {
    position: absolute;
    inset: 0;
    z-index: var(--layer-background);

    overflow: hidden;
    pointer-events: none;
  }

  .trakt-drawer-vip-background {
    position: absolute;
    top: 0;
    inset-inline-start: 0;
    width: 100%;
    height: 100%;

    background: var(--background-vip-drawer);
    z-index: var(--layer-background);
  }
</style>
