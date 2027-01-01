<script lang="ts">
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import type { RecapPlayerPictureProps } from "./RecapPlayerPictureProps.ts";

  const {
    still,
    portraits,
    cover,
    seconds,
    move,
    isActive,
    isRunning,
    isFrozen,
    isDimmed,
  }: RecapPlayerPictureProps = $props();

  const MAX_ZOOM = 1.7;
  const FACE_WIDTH = 12;
  const CLOSE_UP_WIDTH = 20;

  const zoom = $derived(
    still?.face && still.toX == null
      ? Math.min(MAX_ZOOM, Math.max(1, FACE_WIDTH / still.face))
      : 1,
  );
  const isCloseUp = $derived((still?.face ?? 0) >= CLOSE_UP_WIDTH);
  const hasPortraits = $derived(!still && portraits.length > 0);
  const isPan = $derived(still?.toX != null);
</script>

<div
  class="trakt-recap-player-picture"
  class:is-active={isActive}
  class:is-running={isRunning}
  class:is-frozen={isFrozen}
  class:is-dimmed={isDimmed}
  class:is-pan={isPan}
  class:is-close-up={isCloseUp}
  class:has-portraits={hasPortraits}
  data-move={move % 2 === 0 ? "in" : "out"}
  style:--still-x={still?.x ?? 50}
  style:--still-to-x={still?.toX ?? still?.x ?? 50}
  style:--still-y={still?.y ?? 40}
  style:--still-zoom={zoom}
  style:--still-seconds="{seconds}s"
  aria-hidden="true"
>
  <div class="picture-zoom">
    {#if hasPortraits}
      <div class="picture-portraits">
        {#each portraits as portrait (portrait)}
          <CrossOriginImage
            src={portrait}
            alt=""
            loading="eager"
            animate={false}
          />
        {/each}
      </div>
    {:else}
      <div class="picture-place">
        <CrossOriginImage
          src={still?.url ?? cover}
          fallback={cover}
          alt=""
          loading="eager"
          animate={false}
        />
      </div>
    {/if}
  </div>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  /* A still is always 16:9. It is sized to cover its band, then moved so its
     focus point sits at the aim point, without ever showing an edge. On a tall
     screen the band stops above the text, which shows more of the still. */
  .trakt-recap-player-picture {
    --aim-x: 50cqw;
    --band: 100cqh;
    --aim-y: calc(var(--band) * 0.4);
    --place-width: calc(max(100cqw, var(--band) * 16 / 9) * var(--still-zoom));
    --place-height: calc(var(--place-width) * 9 / 16);
    --place-x: clamp(
      100cqw - var(--place-width),
      var(--aim-x) - var(--place-width) * var(--still-x) / 100,
      0px
    );
    --place-to-x: clamp(
      100cqw - var(--place-width),
      var(--aim-x) - var(--place-width) * var(--still-to-x) / 100,
      0px
    );
    --place-y: clamp(
      var(--band) - var(--place-height),
      var(--aim-y) - var(--place-height) * var(--still-y) / 100,
      0px
    );

    position: absolute;
    inset: 0;
    overflow: hidden;
    opacity: 0;
    transition: opacity var(--leave-duration) ease-in var(--leave-delay);

    &.is-active {
      z-index: 1;
      opacity: 1;
      transition: opacity var(--enter-duration) ease-out var(--enter-delay);
    }

    .picture-zoom {
      position: absolute;
      inset: 0 0 auto;
      height: var(--band);
      transform-origin: var(--aim-x) var(--aim-y);
    }

    &.is-frozen :global(img) {
      filter: grayscale(1) brightness(1.08);
    }

    &.is-dimmed :global(img) {
      filter: brightness(0.62);
    }

    &.is-dimmed.is-frozen :global(img) {
      filter: grayscale(1) brightness(0.36);
    }

    .picture-place {
      width: var(--place-width);
      height: var(--place-height);
      transform: translate(var(--place-x), var(--place-y));
    }

    .picture-portraits {
      display: flex;
      justify-content: flex-end;
      height: 100%;
      margin-inline-start: auto;
      width: min(calc(100cqh * 0.8), 60cqw);
      mask-image: linear-gradient(to right, transparent, black 42%);

      &:dir(rtl) {
        mask-image: linear-gradient(to left, transparent, black 42%);
      }

      &:has(:global(img + img)) {
        width: min(calc(100cqh * 1.15), 72cqw);
      }
    }

    :global(img) {
      display: block;
      width: 100%;
      min-width: 0;
      height: 100%;
      object-fit: cover;
    }

    .picture-portraits :global(img) {
      flex: 1;
      object-position: 50% 15%;
    }

    /* The second portrait melts into the first instead of meeting it at a seam. */
    .picture-portraits :global(img + img) {
      margin-inline-start: -14%;
      mask-image: linear-gradient(to right, transparent, black 24%);

      &:dir(rtl) {
        mask-image: linear-gradient(to left, transparent, black 24%);
      }
    }

    &.has-portraits.is-frozen :global(img) {
      filter: grayscale(1) brightness(0.92);
    }
  }

  @container (max-aspect-ratio: 1 / 1) {
    .trakt-recap-player-picture {
      --band: 80cqh;
      mask-image: linear-gradient(
        to bottom,
        black calc(var(--band) * 0.66),
        transparent var(--band)
      );

      /* A lower band is a wider crop, which keeps a whole head in view. */
      &.is-close-up {
        --band: 64cqh;
      }

      &.has-portraits {
        --band: 72cqh;
      }

      .picture-portraits,
      .picture-portraits:has(:global(img + img)) {
        width: 100cqw;
        mask-image: none;
      }

      /* Two heads side by side need a lower band to fit next to each other. */
      &.has-portraits:has(:global(img + img)) {
        --band: 62cqh;
      }

      .picture-portraits :global(img + img) {
        margin-inline-start: -7%;
        mask-image: linear-gradient(to right, transparent, black 13%);

        &:dir(rtl) {
          mask-image: linear-gradient(to left, transparent, black 13%);
        }
      }
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    .trakt-recap-player-picture {
      .picture-zoom,
      .picture-place {
        animation-duration: calc(var(--still-seconds) + 1s);
        animation-timing-function: linear;
        animation-fill-mode: both;
        animation-play-state: paused;
      }

      .picture-zoom {
        animation-name: recap-push-in;
      }

      &[data-move="out"] .picture-zoom {
        animation-name: recap-pull-out;
      }

      &.is-pan .picture-place {
        animation-name: recap-pan;
        animation-timing-function: cubic-bezier(0.45, 0, 0.55, 1);
      }

      &.is-running .picture-zoom,
      &.is-running .picture-place {
        animation-play-state: running;
      }
    }
  }

  @keyframes recap-push-in {
    to {
      transform: scale(1.07);
    }
  }

  @keyframes recap-pull-out {
    from {
      transform: scale(1.07);
    }
  }

  @keyframes recap-pan {
    to {
      transform: translate(var(--place-to-x), var(--place-y));
    }
  }
</style>
