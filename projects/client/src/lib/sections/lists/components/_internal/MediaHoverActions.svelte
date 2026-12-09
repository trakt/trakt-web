<script lang="ts">
  import CloseIcon from "$lib/components/icons/CloseIcon.svelte";
  import { useEditMode } from "$lib/features/edit-mode/useEditMode";
  import * as m from "$lib/features/i18n/messages.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import { createInlineTrackHost } from "$lib/sections/media-actions/mark-as-watched/createInlineTrackHost.ts";
  import type { InlineTrackHost } from "$lib/sections/media-actions/mark-as-watched/InlineTrackHost.ts";
  import MarkAsWatchedOptions from "$lib/sections/media-actions/mark-as-watched/MarkAsWatchedOptions.svelte";
  import { type Snippet, tick } from "svelte";
  import { hoverReveal } from "./hoverReveal.ts";
  import MediaHoverDetails from "./MediaHoverDetails.svelte";
  import type { MediaHoverCardProps } from "./MediaHoverCardProps.ts";

  const {
    children,
    hasDetails = false,
    ...details
  }: MediaHoverCardProps & { hasDetails?: boolean } = $props();

  const media = $derived(details.media);

  const { isEditMode } = useEditMode();

  let isRevealed = $state(false);
  let hasRevealed = $state(false);
  let listHeight = $state(0);
  let coverArea = $state<HTMLElement>();
  let actionsArea = $state<HTMLElement>();

  let trackRequest = $state<Parameters<InlineTrackHost["open"]>[0]>();
  let isTrackOpen = $state(false);
  let trackSheet = $state<HTMLElement>();

  const closeTrack = () => {
    isTrackOpen = false;
  };

  const focusFirstTrackOption = async () => {
    await tick();
    trackSheet
      ?.querySelector<HTMLElement>("li")
      ?.focus({ preventScroll: true });
  };

  createInlineTrackHost({
    open: (request) => {
      if (!isRevealed) return false;

      const hasFocusInside =
        actionsArea?.contains(document.activeElement) ?? false;

      trackRequest = request;
      isTrackOpen = true;

      if (hasFocusInside) focusFirstTrackOption();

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
        reserve={listHeight}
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
        style:--hover-actions-tone={media.colors?.[1]}
        bind:this={actionsArea}
      >
        {#if !hasDetails}
          <div class="hover-actions-scrim"></div>
        {/if}

        {#if hasRevealed}
          <ul
            class="hover-actions-list"
            aria-label={m.button_label_popup_menu({ title: media.title })}
            inert={isTrackOpen}
            bind:offsetHeight={listHeight}
          >
            {@render items()}
          </ul>
        {/if}

        {#if trackRequest}
          <div
            class="hover-track-sheet"
            class:is-open={isTrackOpen}
            role="dialog"
            tabindex="-1"
            aria-label={trackRequest.title}
            inert={!isTrackOpen}
            bind:this={trackSheet}
            onkeydown={(event) => {
              if (event.key !== "Escape") return;
              event.stopPropagation();
              closeTrack();
            }}
          >
            <div class="hover-track-header">
              <p class="hover-track-title">{m.button_text_track()}</p>
              <button
                type="button"
                class="hover-track-close"
                aria-label={m.button_label_close()}
                onclick={closeTrack}
              >
                <CloseIcon />
              </button>
            </div>

            <ul class="hover-actions-list hover-track-list">
              {#key trackRequest}
                <MarkAsWatchedOptions
                  {...trackRequest.mediaStore}
                  title={trackRequest.title}
                  onWatched={trackRequest.onWatched}
                  onDone={closeTrack}
                />
              {/key}
            </ul>
          </div>
        {/if}
      </div>
    </RenderFor>
  {/if}
{/snippet}

<div
  class="trakt-media-hover-actions"
  use:hoverReveal={{
    getTargets: () => [coverArea, actionsArea],
    onChange: (next) => {
      isRevealed = next;
      hasRevealed ||= next;
      if (!next) closeTrack();
    },
  }}
>
  {@render children(cover, actions)}
</div>

<style>
  .trakt-media-hover-actions {
    --hover-actions-ease: cubic-bezier(0.2, 0.8, 0.2, 1);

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
    inset: 0;

    background: linear-gradient(
      to top,
      var(--hover-actions-base) 0%,
      color-mix(in oklab, var(--hover-actions-base) 94%, transparent) 55%,
      color-mix(in oklab, var(--hover-actions-base) 70%, transparent) 80%,
      color-mix(in oklab, var(--hover-actions-base) 35%, transparent) 100%
    );

    opacity: 0;
    transform: translateY(18%);
    transition:
      opacity 120ms var(--hover-actions-ease),
      transform 120ms var(--hover-actions-ease);

    .is-revealed & {
      opacity: 1;
      transform: none;
      transition-duration: 220ms, 260ms;
    }
  }

  .hover-actions-list {
    position: absolute;
    inset-inline: 0;
    inset-block-end: 0;

    display: grid;
    gap: var(--ni-4);

    margin: 0;
    padding: var(--ni-8);
    list-style: none;

    visibility: hidden;
    transition: visibility 0s linear 120ms;

    .is-revealed & {
      visibility: visible;
      transition-delay: 0s;
    }
  }

  .hover-actions .hover-actions-list :global(li) {
    --item-padding-block: var(--ni-6);
    --item-padding-inline: var(--ni-10);
    --icon-gap: var(--ni-8);
    --hover-actions-step: 0;

    min-height: var(--ni-32);
    border: none;
    border-radius: var(--border-radius-s);

    color: var(--color-overlay-foreground);
    background-color: color-mix(
      in srgb,
      var(--color-overlay-foreground) 8%,
      transparent
    );

    pointer-events: auto;

    opacity: 0;
    transform: translateY(var(--ni-6));
    transition:
      background-color var(--transition-increment) ease-in-out,
      opacity 90ms var(--hover-actions-ease),
      transform 90ms var(--hover-actions-ease);
  }

  .hover-actions .hover-actions-list :global(li:hover:not([disabled="true"])),
  .hover-actions .hover-actions-list :global(li:active) {
    background-color: color-mix(
      in srgb,
      var(--color-overlay-foreground) 18%,
      transparent
    );
  }

  .hover-actions .hover-actions-list :global(li[data-color="red"]) {
    color: var(--red-300);
  }

  .hover-actions .hover-actions-list :global(li:nth-child(2)) {
    --hover-actions-step: 1;
  }

  .hover-actions .hover-actions-list :global(li:nth-child(3)) {
    --hover-actions-step: 2;
  }

  .hover-actions .hover-actions-list :global(li:nth-child(4)) {
    --hover-actions-step: 3;
  }

  .hover-actions .hover-actions-list :global(li:nth-child(n + 5)) {
    --hover-actions-step: 4;
  }

  .hover-actions.is-revealed .hover-actions-list :global(li) {
    opacity: 1;
    transform: none;
    transition-duration: var(--transition-increment), 200ms, 240ms;
    transition-delay: 0ms, calc(40ms + var(--hover-actions-step) * 25ms),
      calc(40ms + var(--hover-actions-step) * 25ms);
  }

  @starting-style {
    .hover-actions.is-revealed .hover-actions-list :global(li) {
      opacity: 0;
      transform: translateY(var(--ni-6));
    }
  }

  .hover-actions .hover-actions-list :global(.item-icon) {
    color: color-mix(
      in srgb,
      var(--color-overlay-foreground) 80%,
      transparent
    );
  }

  .hover-actions .hover-actions-list :global(.item-icon svg) {
    width: var(--ni-16);
    height: var(--ni-16);
  }

  .hover-actions .hover-actions-list :global(.item-label p) {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    line-clamp: 2;
    -webkit-line-clamp: 2;
    overflow: hidden;
    white-space: normal;
    text-wrap: balance;

    font-size: var(--font-size-text-small);
    font-weight: 600;
    line-height: 1.25;
  }

  @container (width < 150px) {
    .hover-actions .hover-actions-list :global(li) {
      --item-padding-inline: var(--ni-8);
      --icon-gap: var(--ni-6);
    }

    .hover-actions .hover-actions-list :global(.item-label p) {
      line-clamp: 3;
      -webkit-line-clamp: 3;
    }
  }

  @container (height < 210px) {
    .hover-actions-list {
      gap: var(--ni-2);
      padding: var(--ni-6);
    }

    .hover-actions .hover-actions-list :global(li) {
      --item-padding-block: var(--ni-4);

      min-height: var(--ni-28);
    }
  }

  @container (orientation: landscape) {
    .hover-actions-list {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  .hover-track-sheet {
    position: absolute;
    inset-inline: 0;
    inset-block-end: 0;
    max-height: 100%;
    overflow-y: auto;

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

  @starting-style {
    .hover-track-sheet.is-open {
      transform: translateY(100%);
    }
  }

  .hover-track-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--ni-8);

    padding-block-start: var(--ni-8);
    padding-inline: var(--ni-12) var(--ni-8);
  }

  .hover-track-title {
    font-size: var(--font-size-text-small);
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;

    color: color-mix(
      in srgb,
      var(--color-overlay-foreground) 72%,
      transparent
    );
  }

  .hover-track-close {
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
      width: var(--ni-16);
      height: var(--ni-16);
    }

    &:hover {
      background-color: color-mix(
        in srgb,
        var(--color-overlay-foreground) 14%,
        transparent
      );
    }

    &:focus-visible {
      outline: var(--border-thickness-xs) solid currentColor;
    }
  }

  .hover-actions-list.hover-track-list {
    position: static;
  }

  @media (prefers-reduced-motion: reduce) {
    .hover-track-sheet {
      transform: none !important;
      transition-duration: 1ms !important;
    }

    .hover-actions-cover :global(.trakt-card-cover-image),
    .hover-actions-scrim,
    .hover-actions .hover-actions-list :global(li) {
      transform: none !important;
      transition-duration: 1ms !important;
      transition-delay: 0ms !important;
    }
  }
</style>
