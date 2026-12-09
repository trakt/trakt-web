<script lang="ts">
  import PauseIcon from "$lib/components/icons/PauseIcon.svelte";
  import PlayArrowIcon from "$lib/components/icons/PlayArrowIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { SoundtrackTrack } from "$lib/requests/models/SoundtrackTrack";

  const {
    track,
    number,
    isActive = false,
    isPaused = true,
    progress = 0,
    onPlay,
  }: {
    track: SoundtrackTrack;
    // Counted in the order shown, so a filtered list still reads 1, 2, 3.
    number: number;
    // The row the player is on, whether it is sounding or paused.
    isActive?: boolean;
    isPaused?: boolean;
    // 0 to 1 through the current preview; only drawn on the active row.
    progress?: number;
    onPlay: (track: SoundtrackTrack) => void;
  } = $props();

  const isPlayable = $derived(Boolean(track.spotifyId));
  const isSounding = $derived(isActive && !isPaused);
</script>

{#snippet body()}
  <span class="row-lead" aria-hidden="true">
    <span class="lead-number">{number}</span>

    {#if isActive}
      <span class="lead-equalizer">
        <span class="equalizer-bar"></span>
        <span class="equalizer-bar"></span>
        <span class="equalizer-bar"></span>
      </span>
    {/if}

    {#if isPlayable}
      <span class="lead-action">
        {#if isSounding}
          <PauseIcon />
        {:else}
          <PlayArrowIcon />
        {/if}
      </span>
    {/if}
  </span>

  <span class="row-copy">
    <span class="row-title bold ellipsis">{track.title}</span>
    {#if track.performer}
      <span class="row-performer secondary ellipsis">{track.performer}</span>
    {/if}
  </span>

  {#if isActive}
    <span class="row-progress" aria-hidden="true">
      <span class="progress-fill"></span>
    </span>
  {/if}
{/snippet}

<li
  class="trakt-soundtrack-row"
  class:is-playable={isPlayable}
  class:is-active={isActive}
  class:is-paused={isPaused}
  style:--soundtrack-row-progress={progress}
>
  {#if isPlayable}
    <button
      class="row-surface"
      type="button"
      aria-label={isSounding
        ? m.button_label_pause_track({ title: track.title })
        : m.button_label_play_track({ title: track.title })}
      onclick={() => onPlay(track)}
    >
      {@render body()}
    </button>
  {:else}
    <div class="row-surface">
      {@render body()}
      <span class="row-unmatched">{m.text_soundtrack_unmatched()}</span>
    </div>
  {/if}
</li>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-soundtrack-row {
    --row-height: var(--ni-60);
    --row-lead: var(--ni-28);
    --row-gap: var(--ni-10);
    --row-padding-start: var(--ni-10);
    --row-padding-end: var(--ni-6);

    @include for-desktop {
      --row-height: calc(var(--ni-64) + var(--ni-4));
      --row-lead: var(--ni-48);
      --row-gap: var(--ni-12);
      --row-padding-start: var(--ni-12);
      --row-padding-end: var(--ni-12);
    }

    position: relative;

    height: var(--row-height);
  }

  .row-surface {
    display: grid;
    grid-template-columns: var(--row-lead) minmax(0, 1fr);
    gap: var(--row-gap);
    align-items: center;

    box-sizing: border-box;
    width: 100%;
    height: 100%;
    margin: 0;
    padding-block: 0;
    padding-inline: var(--row-padding-start) var(--row-padding-end);

    color: inherit;
    font: inherit;
    text-align: start;

    /* Longhand on purpose: the active tint is a color-mix, and the shorthand
       would reset it mid-transition. */
    background-color: transparent;
    border: none;
    border-radius: var(--border-radius-m);

    transition: background-color var(--transition-increment) ease-in-out;

    &:focus-visible {
      outline: var(--border-thickness-xs) solid var(--color-soundtrack-accent);
      outline-offset: calc(-1 * var(--border-thickness-xs));
    }
  }

  .is-playable .row-surface {
    cursor: pointer;
  }

  .is-active .row-surface {
    background-color: var(--color-soundtrack-row-active-background);
  }

  /* Number, equalizer and play button share one cell; state picks which one
     shows. */
  .row-lead {
    display: grid;
    place-items: center;

    height: var(--ni-40);

    > * {
      grid-area: 1 / 1;
    }
  }

  .lead-number {
    color: var(--color-text-secondary);
    font-variant-numeric: tabular-nums;
  }

  .is-active .lead-number {
    visibility: hidden;
  }

  .lead-equalizer {
    display: flex;
    gap: var(--ni-2);
    align-items: flex-end;

    height: var(--ni-14);
  }

  .equalizer-bar {
    width: var(--ni-3);
    height: 100%;

    background-color: var(--color-soundtrack-accent);
    border-radius: var(--border-radius-s);

    transform-origin: bottom;
    animation: equalize 0.9s ease-in-out infinite;

    &:nth-child(2) {
      animation-delay: 0.2s;
    }

    &:nth-child(3) {
      animation-delay: 0.4s;
    }
  }

  .is-paused .equalizer-bar {
    animation-play-state: paused;
  }

  @keyframes equalize {
    0%,
    100% {
      transform: scaleY(0.3);
    }

    50% {
      transform: scaleY(1);
    }
  }

  .lead-action {
    display: none;
    align-items: center;
    justify-content: center;

    box-sizing: border-box;
    width: var(--ni-36);
    height: var(--ni-36);

    color: var(--color-text-primary);

    background-color: transparent;
    border: var(--border-thickness-xxs) solid
      color-mix(in srgb, var(--color-text-primary) 35%, transparent);
    border-radius: 50%;

    transition: var(--transition-increment) ease-in-out;
    transition-property: background-color, border-color, color;

    :global(svg) {
      width: var(--ni-24);
      height: var(--ni-24);
    }
  }

  .is-active .lead-action {
    color: var(--color-soundtrack-play-foreground);

    background-color: var(--color-soundtrack-play-background);
    border-color: var(--color-soundtrack-play-background);
  }

  /* Pointer hover swaps the number (or equalizer) for the play button; touch
     never sees it, and keyboard focus gets the same swap so the action is
     visible where the focus ring is. */
  @mixin reveal-action {
    .lead-number,
    .lead-equalizer {
      visibility: hidden;
    }

    .lead-action {
      display: flex;
    }
  }

  .is-playable .row-surface:focus-visible {
    @include reveal-action;
  }

  @include for-mouse {
    .is-playable .row-surface:hover {
      @include reveal-action;
    }

    .is-playable:not(.is-active) .row-surface:hover {
      background-color: color-mix(
        in srgb,
        var(--color-foreground) 7%,
        transparent
      );
    }

    .lead-action:hover {
      color: var(--color-soundtrack-play-foreground);

      background-color: var(--color-soundtrack-play-background);
      border-color: var(--color-soundtrack-play-background);
    }
  }

  .row-copy {
    display: flex;
    flex-direction: column;
    gap: var(--ni-2);
    min-width: 0;
  }

  .row-title {
    @include for-desktop {
      font-size: var(--ni-16);
    }
  }

  .is-active .row-title {
    color: var(--color-soundtrack-title-active);
  }

  .trakt-soundtrack-row:not(.is-playable) .row-title {
    color: var(--color-text-secondary);
  }

  .row-performer {
    font-size: var(--font-size-text-small);
  }

  .row-unmatched {
    @include visually-hidden;
  }

  /* Runs under the copy, not the number, so it reads as this track's
     progress rather than a row divider. */
  .row-progress {
    position: absolute;
    inset-block-end: 0;
    inset-inline-start: calc(
      var(--row-padding-start) + var(--row-lead) + var(--row-gap)
    );
    inset-inline-end: var(--row-padding-end);

    height: var(--ni-2);
    overflow: hidden;

    background-color: color-mix(
      in srgb,
      var(--color-foreground) 8%,
      transparent
    );
    border-radius: var(--border-radius-s);
  }

  /* Spotify reports position about once a second; a linear glide over the
     same interval keeps the fill moving between reports. */
  .progress-fill {
    display: block;

    inline-size: calc(var(--soundtrack-row-progress) * 100%);
    height: 100%;

    background-color: var(--color-soundtrack-accent);

    transition: inline-size 1s linear;
  }

  @media (prefers-reduced-motion: reduce) {
    .equalizer-bar {
      animation: none;

      &:nth-child(1) {
        transform: scaleY(0.6);
      }

      &:nth-child(3) {
        transform: scaleY(0.4);
      }
    }

    .progress-fill {
      transition: none;
    }
  }
</style>
