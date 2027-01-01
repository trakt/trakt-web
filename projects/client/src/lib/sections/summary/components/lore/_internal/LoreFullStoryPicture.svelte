<script lang="ts">
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import type { LoreFullStoryPictureProps } from "./LoreFullStoryPictureProps.ts";

  const {
    scene,
    move,
    cover,
    isActive,
    isRunning,
    isDimmed,
  }: LoreFullStoryPictureProps = $props();

  const MOVES = ["push-in", "pull-out", "drift-left", "drift-right"] as const;
</script>

<div
  class="trakt-lore-story-picture"
  class:is-active={isActive}
  class:is-running={isActive && isRunning}
  class:is-dimmed={isDimmed}
  class:is-wide={!scene.isGenerated}
  data-move={MOVES[move % MOVES.length]}
  style:--picture-focus={scene.focus}
  aria-hidden="true"
>
  {#if !scene.isGenerated}
    <div class="picture-glow">
      <CrossOriginImage
        src={scene.url}
        fallback={cover}
        alt=""
        loading="eager"
      />
    </div>
  {/if}
  <div class="picture-frame">
    <div class="picture-move">
      <CrossOriginImage
        src={scene.url}
        fallback={cover}
        alt=""
        loading="eager"
      />
    </div>
  </div>
</div>

<style>
  .trakt-lore-story-picture {
    position: absolute;
    inset: 0;
    opacity: 0;
    transition: opacity calc(var(--transition-increment) * 6) ease-in-out;

    &.is-active {
      opacity: 1;
    }

    &.is-dimmed {
      filter: brightness(0.4);
    }

    :global(img) {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      --focus-stretch: 2.4%; /* a 6:5 picture on a phone */
      object-position: clamp(
          0%,
          50% + (var(--picture-focus) - 50) * var(--focus-stretch),
          100%
        )
        30%;
    }

    .picture-frame,
    .picture-glow {
      position: absolute;
      inset: 0;
      overflow: hidden;
    }

    .picture-move {
      width: 100%;
      height: 100%;
    }

    &.is-wide .picture-frame {
      inset-block-end: 34%;
      mask-image: linear-gradient(to bottom, black 62%, transparent);
    }

    .picture-glow {
      filter: blur(var(--ni-40)) brightness(0.45) saturate(1.2);
      transform: scale(1.3);
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    .trakt-lore-story-picture {
      .picture-move {
        animation: story-push-in 20s ease-out both paused;
      }

      &.is-running .picture-move {
        animation-play-state: running;
      }

      &[data-move="pull-out"] .picture-move {
        animation-name: story-pull-out;
      }

      &[data-move="drift-left"] .picture-move {
        animation-name: story-drift-left;
      }

      &[data-move="drift-right"] .picture-move {
        animation-name: story-drift-right;
      }
    }
  }

  @keyframes story-push-in {
    to {
      transform: scale(1.16);
    }
  }

  @keyframes story-pull-out {
    from {
      transform: scale(1.18);
    }
  }

  @keyframes story-drift-left {
    from {
      transform: scale(1.14) translateX(4%);
    }

    to {
      transform: scale(1.14) translateX(-4%);
    }
  }

  @keyframes story-drift-right {
    from {
      transform: scale(1.14) translateX(-4%);
    }

    to {
      transform: scale(1.14) translateX(4%);
    }
  }
</style>
