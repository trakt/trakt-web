<script lang="ts">
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import TiltIcon from "$lib/components/icons/TiltIcon.svelte";
  import * as m from "$lib/features/i18n/messages";
  import type { Attachment } from "svelte/attachments";
  import { composeLivingPosterStack } from "../../_internal/composeLivingPosterStack";
  import { createLivingPosterMotion } from "../../_internal/createLivingPosterMotion";
  import { effectCanvas } from "../../_internal/effectCanvas";
  import { motionCanvas } from "../../_internal/motionCanvas";
  import type { LivingPoster } from "../../models/LivingPoster";
  import type { OrientationAccess } from "../../models/OrientationAccess";
  import LivingPosterEffectLayer from "./LivingPosterEffectLayer.svelte";

  const {
    poster,
    onsettledchange,
  }: {
    poster: LivingPoster;
    onsettledchange?: (isSettled: boolean) => void;
  } = $props();

  const stack = $derived(composeLivingPosterStack(poster));
  const { track: trackTilt } = useTrack(AnalyticsEvent.LivingPosterTilt);
  const { track: trackDrag } = useTrack(AnalyticsEvent.LivingPosterDrag);

  const motion = createLivingPosterMotion({
    onaccesschange: (access) => (tiltAccess = access),
    ondrag: () => trackDrag(),
  });

  let isRevealed = $state(false);
  let tiltAccess = $state<OrientationAccess>("unsupported");

  const reveal: Attachment<HTMLElement> = (root) => {
    const frames = { first: 0, second: 0 };
    let isCancelled = false;

    frames.first = requestAnimationFrame(async () => {
      const layers = root.querySelectorAll<HTMLImageElement>(
        "img.living-poster-layer",
      );
      const decoded = await Promise.all(
        Array.from(layers, (layer) =>
          layer.decode().then(
            () => layer.naturalWidth > 0,
            () => false,
          ),
        ),
      );
      if (isCancelled || !decoded.every(Boolean)) return;

      frames.second = requestAnimationFrame(() => (isRevealed = true));
    });

    return () => {
      isCancelled = true;
      cancelAnimationFrame(frames.first);
      cancelAnimationFrame(frames.second);
    };
  };

  const requestTilt = async () => {
    const outcome = await motion.requestTilt();
    if (outcome) trackTilt({ outcome });
  };

  const resetOnDestroy: Attachment<HTMLElement> = () => () =>
    onsettledchange?.(false);

  const ontransitionend = (event: TransitionEvent) => {
    if (event.target !== event.currentTarget) return;
    if (event.propertyName !== "opacity") return;

    motion.release();
    onsettledchange?.(true);
  };
</script>

<div
  class="trakt-living-poster"
  class:is-revealed={isRevealed}
  aria-hidden="true"
  {@attach motion.root}
  {@attach reveal}
  {@attach resetOnDestroy}
  {ontransitionend}
>
  <div class="living-poster-tilt">
    <div class="living-poster-lift-shadow"></div>
    <div class="living-poster-card">
      <div class="living-poster-plane">
        {#each stack as item (item.key)}
          {#if item.type === "layer"}
            <img
              class="living-poster-layer"
              class:is-cutout={item.isCutout}
              src={item.src}
              alt=""
              draggable="false"
              style:--s={item.shift}
            />
            {#if item.motion}
              <canvas
                class="living-poster-layer living-poster-motion"
                class:is-cutout={item.isCutout && item.motion.kind !== "energy"}
                style:--s={item.shift}
                {@attach motionCanvas({
                  motion: item.motion,
                  layerSrc: item.src,
                  addPainter: motion.addPainter,
                })}
              ></canvas>
            {/if}
          {:else if item.type === "steam"}
            <canvas
              class="living-poster-canvas"
              style:--s={item.shift}
              {@attach motionCanvas({
                motion: item.motion,
                layerSrc: null,
                addPainter: motion.addPainter,
              })}
            ></canvas>
          {:else if item.type === "canvas"}
            <canvas
              class="living-poster-canvas"
              class:is-screen={item.isScreen}
              style:--s={item.shift}
              {@attach effectCanvas({
                effects: item.effects,
                plane: item.plane,
                sources: item.sources,
                addPainter: motion.addPainter,
              })}
            ></canvas>
          {:else}
            <LivingPosterEffectLayer
              effect={item.effect}
              shift={item.shift}
              mask={item.mask}
            />
          {/if}
        {/each}
        <div class="living-poster-vignette"></div>
      </div>
      <div class="living-poster-glare"></div>
    </div>
  </div>
</div>

{#if isRevealed && tiltAccess === "needs-permission"}
  <div class="living-poster-tilt-prompt">
    <ActionButton
      label={m.button_label_living_poster_tilt()}
      onclick={requestTilt}
      size="small"
      variant="secondary"
    >
      <TiltIcon />
    </ActionButton>
  </div>
{/if}

<style>
  .trakt-living-poster {
    --rx: 0;
    --ry: 0;
    --lift: 0;
    --reach: 0;
    --presence: 0;

    position: absolute;
    top: 0;
    inset-inline: 0;
    z-index: var(--layer-base);
    aspect-ratio: var(--poster-aspect-ratio, 2 / 3);
    perspective: 900px;
    pointer-events: none;
    user-select: none;

    opacity: 0;
    transition: opacity calc(var(--transition-increment) * 4) ease-out;

    &.is-revealed {
      opacity: 1;
    }

    &:global([data-paused="true"]) :global(*),
    &:global([data-paused="true"]) :global(*::before) {
      animation-play-state: paused;
    }
  }

  .living-poster-tilt-prompt {
    position: absolute;
    z-index: var(--layer-raised);
    top: var(--gap-s);
    inset-inline-end: var(--gap-s);
  }

  .living-poster-tilt {
    position: absolute;
    inset: 0;
    transform-style: preserve-3d;
    transform: rotateX(calc(var(--ry) * -7deg)) rotateY(calc(var(--rx) * 9deg))
      translateZ(calc(var(--lift) * 18px));
  }

  .living-poster-lift-shadow {
    position: absolute;
    inset: 0;
    border-radius: var(--border-radius-xxl);
    box-shadow: 0 var(--ni-32) var(--ni-64) calc(-1 * var(--ni-12))
      color-mix(in srgb, var(--color-shadow) 85%, transparent);
    opacity: var(--lift);
  }

  .living-poster-card {
    position: absolute;
    inset: 0;
    overflow: hidden;
    border-radius: var(--border-radius-xxl);
    box-shadow: var(--shadow-raised);
    background: var(--shade-900, black);
  }

  .living-poster-plane {
    position: absolute;
    inset: 0;
    transform: scale(calc(1 + var(--reach) * 0.06));
  }

  .living-poster-layer,
  .living-poster-canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    transform: translate3d(
      calc(var(--rx) * var(--s) * -1.9%),
      calc(var(--ry) * var(--s) * -1.9%),
      0
    );
  }

  .living-poster-layer {
    object-fit: cover;

    &.is-cutout {
      filter: drop-shadow(
        calc(var(--rx) * -10px) calc(8px + var(--ry) * -6px) 10px
          rgba(0, 0, 0, calc(0.25 + var(--lift) * 0.3))
      );
    }
  }

  .living-poster-layer:has(+ .living-poster-motion:global([data-live="true"])) {
    visibility: hidden;
  }

  .living-poster-canvas.is-screen {
    mix-blend-mode: screen;
  }

  .trakt-living-poster:global([data-paused="false"]) .living-poster-layer {
    will-change: transform;
  }

  .living-poster-vignette {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: radial-gradient(
      120% 90% at 50% 40%,
      transparent 55%,
      rgba(0, 0, 0, 0.45)
    );
    opacity: var(--presence);
  }

  .living-poster-glare {
    position: absolute;
    inset: -20%;
    pointer-events: none;
    mix-blend-mode: soft-light;
    background: radial-gradient(circle, white, transparent 42%);
    opacity: calc((0.18 + var(--lift) * 0.42) * var(--presence));
    transform: translate3d(calc(var(--rx) * 45%), calc(var(--ry) * 45%), 0);
  }
</style>
