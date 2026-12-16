<script lang="ts">
  import CloseIcon from "$lib/components/icons/CloseIcon.svelte";
  import { useEditMode } from "$lib/features/edit-mode/useEditMode";
  import * as m from "$lib/features/i18n/messages.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import { createInlineListsHost } from "$lib/sections/components/lists-drawer/createInlineListsHost.ts";
  import type { InlineListsHost } from "$lib/sections/components/lists-drawer/InlineListsHost.ts";
  import ListsOptions from "$lib/sections/components/lists-drawer/ListsOptions.svelte";
  import { createInlineTrackHost } from "$lib/sections/media-actions/mark-as-watched/createInlineTrackHost.ts";
  import type { InlineTrackHost } from "$lib/sections/media-actions/mark-as-watched/InlineTrackHost.ts";
  import MarkAsWatchedOptions from "$lib/sections/media-actions/mark-as-watched/MarkAsWatchedOptions.svelte";
  import MoreIcon from "$lib/components/icons/MoreIcon.svelte";
  import { type Snippet, tick } from "svelte";
  import { createHoverStripScope } from "./createHoverStripScope.ts";
  import { hoverReveal } from "./hoverReveal.ts";
  import MediaHoverDetails from "./MediaHoverDetails.svelte";
  import type { MediaHoverCardProps } from "./MediaHoverCardProps.ts";

  type SheetKind = "track" | "lists" | "more";

  const SHEET_TITLES: Record<SheetKind, () => string> = {
    track: m.button_text_track,
    lists: m.header_manage_lists,
    more: m.tab_text_more,
  };

  const ACTIVE_ATTRIBUTE = "data-hover-active";

  const {
    children,
    hasDetails = false,
    orientation = "portrait",
    ...details
  }: MediaHoverCardProps & {
    hasDetails?: boolean;
    orientation?: "portrait" | "landscape";
  } = $props();

  const media = $derived(details.media);

  const { isEditMode } = useEditMode();

  let isRevealed = $state(false);
  let hasRevealed = $state(false);
  let coverArea = $state<HTMLElement>();
  let actionsArea = $state<HTMLElement>();
  let strip = $state<HTMLElement>();
  let sheet = $state<HTMLElement>();

  let trackRequest = $state<Parameters<InlineTrackHost["open"]>[0]>();
  let listsRequest = $state<Parameters<InlineListsHost["open"]>[0]>();
  let sheetKind = $state<SheetKind>("track");
  let isSheetOpen = $state(false);
  let pressedItem: Element | null = null;

  const sheetTitle = $derived(SHEET_TITLES[sheetKind]());

  const markActiveItem = (item: Element | null) => {
    strip
      ?.querySelectorAll(`[${ACTIVE_ATTRIBUTE}]`)
      .forEach((element) => element.removeAttribute(ACTIVE_ATTRIBUTE));
    item?.setAttribute(ACTIVE_ATTRIBUTE, "");
  };

  const closeSheet = () => {
    isSheetOpen = false;
    markActiveItem(null);
  };

  const focusFirstOption = async () => {
    await tick();
    sheet?.querySelector<HTMLElement>("li")?.focus({ preventScroll: true });
  };

  const toggleSheet = (kind: SheetKind) => {
    if (isSheetOpen && sheetKind === kind) {
      closeSheet();
      return;
    }

    const hasFocusInside =
      actionsArea?.contains(document.activeElement) ?? false;

    sheetKind = kind;
    isSheetOpen = true;
    markActiveItem(pressedItem);

    if (hasFocusInside) focusFirstOption();
  };

  const rememberPressedItem = (node: HTMLElement) => {
    const remember = (event: Event) => {
      pressedItem =
        event.target instanceof Element ? event.target.closest("li") : null;
    };

    node.addEventListener("click", remember, true);
    node.addEventListener("keydown", remember, true);

    return {
      destroy: () => {
        node.removeEventListener("click", remember, true);
        node.removeEventListener("keydown", remember, true);
      },
    };
  };

  createHoverStripScope();

  createInlineTrackHost({
    open: (request) => {
      if (!isRevealed) return false;

      trackRequest = request;
      toggleSheet("track");

      return true;
    },
  });

  createInlineListsHost({
    open: (request) => {
      if (!isRevealed) return false;

      listsRequest = request;
      toggleSheet("lists");

      return true;
    },
  });
</script>

{#snippet cover(content: Snippet)}
  <div
    class="hover-actions-cover"
    class:is-revealed={isRevealed}
    bind:this={coverArea}
  >
    {@render content()}

    {#if hasDetails}
      <MediaHoverDetails
        {...details}
        {isRevealed}
        isMounted={hasRevealed}
        isCompact
      />
    {/if}
  </div>
{/snippet}

{#snippet actions(items: Snippet)}
  {#if !$isEditMode}
    <RenderFor audience="authenticated">
      <div
        class="hover-actions"
        class:is-revealed={isRevealed}
        class:has-sheet={isSheetOpen}
        data-orientation={orientation}
        style:--hover-actions-tone={media.colors?.[1]}
        bind:this={actionsArea}
      >
        <div class="hover-actions-scrim"></div>

        {#if hasRevealed}
          <ul
            class="hover-actions-strip"
            aria-label={m.button_label_popup_menu({ title: media.title })}
            use:rememberPressedItem
            bind:this={strip}
          >
            {@render items()}

            <li class="hover-actions-more">
              <button
                type="button"
                aria-label={m.button_label_popup_menu({ title: media.title })}
                aria-expanded={isSheetOpen && sheetKind === "more"}
                onclick={() => toggleSheet("more")}
              >
                <span class="item-icon">
                  <MoreIcon />
                </span>
                <span class="item-label">
                  <p class="ellipsis">{m.tab_text_more()}</p>
                </span>
              </button>
            </li>
          </ul>
        {/if}

        {#if hasRevealed}
          <div
            class="hover-sheet"
            class:is-open={isSheetOpen}
            role="dialog"
            tabindex="-1"
            aria-label={sheetTitle}
            inert={!isSheetOpen}
            bind:this={sheet}
            onkeydown={(event) => {
              if (event.key !== "Escape") return;
              event.stopPropagation();
              closeSheet();
            }}
          >
            <div class="hover-sheet-header">
              <p class="hover-sheet-title">{sheetTitle}</p>
              <button
                type="button"
                class="hover-sheet-close"
                aria-label={m.button_label_close()}
                onclick={closeSheet}
              >
                <CloseIcon />
              </button>
            </div>

            <div class="hover-sheet-body">
              {#if sheetKind === "track" && trackRequest}
                <ul>
                  {#key trackRequest}
                    <MarkAsWatchedOptions
                      {...trackRequest.mediaStore}
                      title={trackRequest.title}
                      onWatched={trackRequest.onWatched}
                      onDone={closeSheet}
                    />
                  {/key}
                </ul>
              {/if}

              {#if sheetKind === "more"}
                <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
                <ul class="hover-sheet-more" onclick={closeSheet}>
                  {@render items()}
                </ul>
              {/if}

              {#if sheetKind === "lists" && listsRequest}
                {#key listsRequest}
                  <ListsOptions {...listsRequest} />
                {/key}
              {/if}
            </div>
          </div>
        {/if}
      </div>
    </RenderFor>
  {/if}
{/snippet}

<div
  class="trakt-media-hover-actions"
  class:is-revealed={isRevealed}
  data-orientation={orientation}
  use:hoverReveal={{
    getTargets: () => [coverArea, actionsArea],
    onChange: (next) => {
      isRevealed = next;
      hasRevealed ||= next;
      if (!next) closeSheet();
    },
  }}
>
  {@render children(cover, actions)}
</div>

<style>
  .trakt-media-hover-actions {
    --hover-actions-ease: cubic-bezier(0.2, 0.8, 0.2, 1);

    @media (hover: hover) and (pointer: fine) {
      :global(.trakt-card-action-bar) {
        opacity: 0;
        transition: opacity var(--transition-increment) ease-in-out;
      }

      :global(.trakt-card-action-bar > *) {
        pointer-events: none;
      }

      :global(
        .trakt-card-action-bar:has(:focus-visible, [data-popup-state="opened"])
      ) {
        opacity: 1;
      }

      :global(
        .trakt-card-action-bar:has(:focus-visible, [data-popup-state="opened"])
          > *
      ) {
        pointer-events: auto;
      }
    }
  }

  .hover-actions-cover {
    position: relative;

    :global(.trakt-card-cover-image) {
      transition:
        transform 160ms var(--hover-actions-ease),
        opacity calc(var(--transition-increment) * 2) ease-in-out;
    }

    &.is-revealed :global(.trakt-card-cover-image) {
      transform: scale(1.035);
      transition-duration: 480ms, calc(var(--transition-increment) * 2);
    }
  }

  .hover-actions {
    --hover-actions-base: color-mix(
      in oklab,
      var(--hover-actions-tone, var(--shade-940)) 72%,
      var(--shade-1000)
    );
    --hover-actions-strip-height: var(--ni-48);
    --hover-actions-glass: color-mix(
      in srgb,
      var(--color-overlay-foreground) 8%,
      transparent
    );
    --hover-actions-glass-hover: color-mix(
      in srgb,
      var(--color-overlay-foreground) 18%,
      transparent
    );

    position: absolute;
    inset-block-start: 0;
    inset-inline: 0;
    height: var(--height-override-card-cover, var(--height-card-cover));
    z-index: var(--layer-floating);

    container-type: size;

    border-radius: var(--border-radius-m);
    overflow: hidden;
    pointer-events: none;

    color: var(--color-overlay-foreground);
  }

  .hover-actions-scrim {
    position: absolute;
    inset-inline: 0;
    inset-block-start: 0;
    height: calc(var(--hover-actions-strip-height) * 2);

    background: linear-gradient(
      to bottom,
      color-mix(in oklab, var(--shade-1000) 72%, transparent) 0%,
      color-mix(in oklab, var(--shade-1000) 46%, transparent) 50%,
      transparent 100%
    );

    opacity: 0;
    transition: opacity 120ms var(--hover-actions-ease);

    .is-revealed & {
      opacity: 1;
      transition-duration: 220ms;
    }
  }

  .hover-actions-strip {
    position: absolute;
    inset-inline: 0;
    inset-block-start: 0;

    display: flex;

    box-sizing: border-box;
    height: var(--hover-actions-strip-height);
    margin: 0;
    padding: var(--ni-8) var(--ni-4);
    list-style: none;

    [data-orientation="landscape"] & {
      justify-content: flex-end;
    }

    visibility: hidden;
    transition: visibility 0s linear 120ms;

    .is-revealed & {
      visibility: visible;
      transition-delay: 0s;
    }
  }

  .hover-actions .hover-actions-strip :global(li) {
    --hover-actions-step: 0;

    flex: 1 1 0;
    justify-content: center;

    min-width: 0;
    min-height: 0;
    height: var(--ni-32);
    padding: 0;
    border: none;
    border-radius: 0;

    color: var(--color-overlay-foreground);
    background-color: transparent;

    pointer-events: auto;

    opacity: 0;
    transform: translateY(calc(var(--ni-6) * -1));
    transition:
      opacity 90ms var(--hover-actions-ease),
      transform 90ms var(--hover-actions-ease);
  }

  .hover-actions .hover-actions-strip :global(li),
  .hover-actions .hover-actions-strip :global(li a) {
    position: static;
  }

  .hover-actions
    .hover-actions-strip:has(:global(.trakt-hover-strip-edge))
    :global(li) {
    display: none;
  }

  .hover-actions
    .hover-actions-strip
    :global(
      .trakt-hover-strip-edge[data-edge="start"]
        ~ li:not(.trakt-hover-strip-edge):not(.hover-actions-more):not(
          .history-play-menu-group-item
        ):not(.trakt-hover-strip-edge[data-edge="end"] ~ li)
    ),
  .hover-actions
    .hover-actions-strip:has(:global(.trakt-hover-strip-edge[data-edge="end"]))
    .hover-actions-more.hover-actions-more,
  .hover-actions
    .hover-actions-strip
    :global(
      .trakt-hover-strip-edge[data-edge="start"]
        ~ li:not(.trakt-hover-strip-edge[data-edge="end"] ~ li)
        li
    ) {
    display: flex;
  }

  .hover-actions
    .hover-actions-strip
    :global(
      .trakt-hover-strip-edge[data-edge="start"]
        ~ li.history-play-menu-group-item:not(
          .trakt-hover-strip-edge[data-edge="end"] ~ li
        )
    ),
  .hover-actions .hover-actions-strip :global(.history-play-menu-group) {
    display: contents;
  }

  .hover-actions
    .hover-actions-strip
    :global(.trakt-hover-strip-edge[data-edge="end"] ~ li),
  .hover-actions .hover-actions-strip :global(li.trakt-hover-strip-edge) {
    display: none;
  }

  .hover-actions[data-orientation="landscape"]
    .hover-actions-strip
    :global(li) {
    flex: 0 0 var(--ni-32);
  }

  .hover-actions-more {
    display: none;
    align-items: center;

    button {
      all: unset;

      display: flex;
      align-items: center;
      justify-content: center;

      width: 100%;
      height: 100%;

      cursor: pointer;
      user-select: none;
    }

    button:focus-visible {
      outline: var(--border-thickness-xs) solid currentColor;
      outline-offset: calc(var(--ni-2) * -1);
    }
  }

  .hover-sheet .hover-sheet-body .hover-sheet-more {
    :global(li.history-play-menu-group-item),
    :global(.history-play-menu-group) {
      display: contents;
    }

    :global(
      .trakt-hover-strip-edge[data-edge="start"]
        ~ li:not(.trakt-hover-strip-edge[data-edge="end"] ~ li)
    ) {
      display: none;
    }
  }

  .hover-actions[data-orientation="landscape"]
    .hover-actions-strip
    :global(.item-label) {
    justify-content: flex-end;
  }

  .hover-actions .hover-actions-strip :global(li a) {
    display: flex;
    align-items: center;
    justify-content: center;

    width: 100%;
    height: 100%;
  }

  .hover-actions .hover-actions-strip :global(li:hover:not([disabled="true"])),
  .hover-actions .hover-actions-strip :global(li:active) {
    background-color: transparent;
  }

  .hover-actions
    .hover-actions-strip
    :global(li:hover:not([disabled="true"]) .item-icon),
  .hover-actions .hover-actions-strip :global(li:active .item-icon) {
    background-color: var(--hover-actions-glass-hover);
  }

  .hover-actions
    .hover-actions-strip
    :global(li[data-hover-active] .item-icon.item-icon) {
    background-color: var(--color-overlay-foreground);
  }

  .hover-actions .hover-actions-strip :global(li:nth-child(2)) {
    --hover-actions-step: 1;
  }

  .hover-actions .hover-actions-strip :global(li:nth-child(3)) {
    --hover-actions-step: 2;
  }

  .hover-actions .hover-actions-strip :global(li:nth-child(4)) {
    --hover-actions-step: 3;
  }

  .hover-actions .hover-actions-strip :global(li:nth-child(n + 5)) {
    --hover-actions-step: 4;
  }

  .hover-actions.is-revealed .hover-actions-strip :global(li) {
    opacity: 1;
    transform: none;
    transition-duration: 200ms, 240ms;
    transition-delay: calc(40ms + var(--hover-actions-step) * 25ms);
  }

  @starting-style {
    .hover-actions.is-revealed .hover-actions-strip :global(li) {
      opacity: 0;
      transform: translateY(calc(var(--ni-6) * -1));
    }
  }

  .hover-actions .hover-actions-strip :global(.item-icon) {
    display: flex;
    align-items: center;
    justify-content: center;

    width: min(var(--ni-32), 100%);
    height: var(--ni-32);
    border-radius: var(--border-radius-s);

    color: var(--color-overlay-foreground);
    transition: background-color var(--transition-increment) ease-in-out;
  }

  .hover-actions .hover-actions-strip :global(li[data-color="red"] .item-icon) {
    color: var(--red-300);
  }

  .hover-actions
    .hover-actions-strip
    :global(li[data-hover-active] .item-icon) {
    color: var(--hover-actions-base);
  }

  .hover-actions .hover-actions-strip :global(.item-icon svg) {
    width: var(--ni-16);
    height: var(--ni-16);
  }

  .hover-actions .hover-actions-strip :global(.item-end),
  .hover-actions .hover-actions-strip :global(.item-subtitle) {
    display: none;
  }

  .hover-actions .hover-actions-strip :global(.item-label) {
    position: absolute;
    inset-inline: var(--ni-8);
    inset-block-start: calc(100% - var(--ni-2));

    display: flex;
    justify-content: center;

    pointer-events: none;

    opacity: 0;
    transition: opacity 100ms ease-in-out;
  }

  .hover-actions .hover-actions-strip :global(.item-label p) {
    max-width: 100%;
    box-sizing: border-box;
    padding: var(--ni-6) var(--ni-8);
    border-radius: var(--border-radius-s);

    font-size: var(--ni-12);
    font-weight: 500;
    line-height: 1;

    color: var(--color-text-primary);
    background-color: var(--color-floating-surface);
  }

  .hover-actions .hover-actions-strip :global(li:hover .item-label),
  .hover-actions .hover-actions-strip :global(li:focus-visible .item-label) {
    opacity: 1;
  }

  .hover-actions.has-sheet .hover-actions-strip :global(.item-label) {
    display: none;
  }

  .hover-sheet {
    position: absolute;
    inset-inline: 0;
    inset-block: var(--hover-actions-strip-height) 0;

    display: flex;
    flex-direction: column;

    box-sizing: border-box;
    border-start-start-radius: var(--border-radius-m);
    border-start-end-radius: var(--border-radius-m);

    background-color: color-mix(
      in oklab,
      var(--hover-actions-tone, var(--shade-940)) 50%,
      var(--shade-1000)
    );
    box-shadow: inset 0 var(--ni-1) 0
      color-mix(in srgb, var(--color-overlay-foreground) 14%, transparent);

    pointer-events: auto;

    transform: translateY(100%);
    visibility: hidden;
    transition:
      transform 180ms var(--hover-actions-ease),
      visibility 0s linear 180ms;

    &.is-open {
      transform: none;
      visibility: visible;
      transition:
        transform 320ms var(--hover-actions-ease),
        visibility 0s;
    }
  }

  [data-orientation="landscape"] .hover-sheet {
    inset-block-start: 0;
    border-radius: 0;
  }

  [data-orientation="landscape"] .hover-sheet-body {
    padding-block-end: var(--ni-4);

    > ul,
    :global(.trakt-lists-options ul) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @starting-style {
    .hover-sheet.is-open {
      transform: translateY(100%);
    }
  }

  .hover-sheet-header {
    flex-shrink: 0;

    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--ni-8);

    padding-block-start: var(--ni-4);
    padding-inline: var(--ni-12) var(--ni-4);
  }

  .hover-sheet-title {
    font-size: var(--font-size-tag);
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;

    color: color-mix(
      in srgb,
      var(--color-overlay-foreground) 72%,
      transparent
    );
  }

  .hover-sheet-close {
    display: grid;
    place-items: center;

    width: var(--ni-28);
    height: var(--ni-28);
    padding: 0;

    border: none;
    border-radius: 50%;

    color: var(--color-overlay-foreground);
    background-color: transparent;
    cursor: pointer;

    transition: background-color var(--transition-increment) ease-in-out;

    :global(svg) {
      width: var(--ni-12);
      height: var(--ni-12);
    }

    &:hover {
      background-color: var(--hover-actions-glass-hover);
    }

    &:focus-visible {
      outline: var(--border-thickness-xs) solid currentColor;
    }
  }

  .hover-sheet-body {
    --lists-options-gap: var(--ni-4);
    --lists-options-title-color: color-mix(
      in srgb,
      var(--color-overlay-foreground) 72%,
      transparent
    );
    --checkbox-icon-check-color: var(--hover-actions-base);

    flex: 1;
    min-height: 0;
    overflow-y: auto;
    scrollbar-width: none;

    padding: var(--ni-2) var(--ni-8) var(--ni-8);

    > ul {
      display: grid;
      gap: var(--ni-4);

      margin: 0;
      padding: 0;
      list-style: none;
    }

    :global(.lists-options-title) {
      padding-block-start: var(--ni-4);
      padding-inline: var(--ni-4);
    }
  }

  .hover-sheet .hover-sheet-body :global(li) {
    --item-padding-block: var(--ni-4);
    --item-padding-inline: var(--ni-10);
    --icon-gap: var(--ni-8);

    min-height: var(--ni-28);
    border: none;
    border-radius: var(--border-radius-s);

    color: var(--color-overlay-foreground);
    background-color: var(--hover-actions-glass);
  }

  .hover-sheet .hover-sheet-body :global(li:hover:not([disabled="true"])),
  .hover-sheet .hover-sheet-body :global(li:active) {
    background-color: var(--hover-actions-glass-hover);
  }

  .hover-sheet .hover-sheet-body :global(li[data-color="red"]) {
    color: var(--red-300);
  }

  .hover-sheet .hover-sheet-body :global(.item-icon svg) {
    width: var(--ni-16);
    height: var(--ni-16);
  }

  .hover-sheet .hover-sheet-body :global(.item-end) {
    display: none;
  }

  .hover-sheet .hover-sheet-body :global(.item-label p) {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    line-clamp: 2;
    -webkit-line-clamp: 2;
    overflow: hidden;
    white-space: normal;

    font-size: var(--font-size-text-small);
    font-weight: 600;
    line-height: 1.25;
  }

  @media (prefers-reduced-motion: reduce) {
    .hover-sheet {
      transform: none !important;
      transition-duration: 1ms !important;
    }

    .hover-actions-cover :global(.trakt-card-cover-image),
    .hover-actions .hover-actions-strip :global(li) {
      transform: none !important;
      transition-duration: 1ms !important;
      transition-delay: 0ms !important;
    }
  }
</style>
