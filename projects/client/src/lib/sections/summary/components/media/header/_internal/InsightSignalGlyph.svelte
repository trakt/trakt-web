<script lang="ts">
  import CheckIcon from "$lib/components/icons/CheckIcon.svelte";
  import LikeIcon from "$lib/components/icons/LikeIcon.svelte";
  import SparkleIcon from "$lib/components/icons/SparkleIcon.svelte";
  import { useUser } from "$lib/features/auth/stores/useUser.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import type { InsightRingSignal } from "./InsightRingSignal.ts";

  /*
    One ring for all three signals: a slim band (the outer edge is the glyph's
    edge, the hole holds the rest), trimmed into segments with the
    signal's value inside - its icon (for match, the viewer's own avatar), or a number in the percent display.
    Match, sentiment and reality only differ in the data they hand in, so the
    glyph never knows which signal it draws.

    Every arc is measured on a 360-unit path, so a degree is a dash unit. The
    segments start at 12 o'clock and each loses 5 degrees on both sides, which
    leaves a 10-degree gap between neighbours.
  */
  const {
    signal,
    size = 32,
    gap = 10,
    iconSize = null,
    showAvatar = true,
    hasCenter = true,
  }: {
    signal: InsightRingSignal;
    /* Side in px; the band stays STROKE px wide at every size. */
    size?: number;
    /* Degrees between neighbouring segments. */
    gap?: number;
    /* Fixed px size for the centre icon; by default it follows the size. */
    iconSize?: number | null;
    /* Off where the ring stands for the title, not for the viewer. */
    showAvatar?: boolean;
    /* Off for a ring too small to hold its icon. */
    hasCenter?: boolean;
  } = $props();

  const STROKE = 4;
  const TURN = 360;

  /* Drawn 1:1 in px, so the stroke never scales with the ring. */
  const SIZE = $derived(size);
  const RADIUS = $derived((size - STROKE) / 2);
  const TRIM = $derived(gap / 2);

  const { user } = useUser();

  const glyph = $derived(signal.glyph);
  const span = $derived(TURN / glyph.segments);
  const segments = $derived(
    Array.from({ length: glyph.segments }, (_, index) => ({
      start: index * span + TRIM,
      length: span - gap,
      isFilled: index < glyph.filled,
    })),
  );
</script>

<span
  class="trakt-insight-signal-glyph"
  style:--glyph-color={signal.color}
  style:--glyph-size="var(--insight-ring-size, {size}px)"
  aria-hidden="true"
>
  <svg viewBox="0 0 {SIZE} {SIZE}">
    {#if glyph.percent === null}
      {#each segments as segment (segment.start)}
        <circle
          class="glyph-arc"
          class:is-filled={segment.isFilled}
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          stroke-width={STROKE}
          pathLength={TURN}
          stroke-dasharray="{segment.length} {TURN - segment.length}"
          transform="rotate({segment.start - 90} {SIZE / 2} {SIZE / 2})"
        />
      {/each}
    {:else}
      <circle
        class="glyph-arc"
        cx={SIZE / 2}
        cy={SIZE / 2}
        r={RADIUS}
        stroke-width={STROKE}
      />
      <circle
        class="glyph-arc is-filled"
        cx={SIZE / 2}
        cy={SIZE / 2}
        r={RADIUS}
        stroke-width={STROKE}
        pathLength={100}
        stroke-dasharray="{glyph.percent} 100"
        transform="rotate(-90 {SIZE / 2} {SIZE / 2})"
      />
    {/if}
  </svg>

  {#if hasCenter}
  <span
    class="glyph-center"
    data-icon={signal.key}
    style:--glyph-icon-size={iconSize === null ? undefined : `${iconSize}px`}
  >
    {#if glyph.center !== null}
      <span class="glyph-number">{glyph.center}</span>
    {:else if signal.key === "match" && showAvatar && $user?.avatar?.url}
      <span class="glyph-avatar">
        <CrossOriginImage
          src={$user.avatar.url}
          alt={m.image_alt_user_avatar({ username: $user.username })}
        />
      </span>
    {:else if signal.key === "match"}
      <SparkleIcon />
    {:else if signal.key === "sentiment"}
      <!--
        Sentiment is a reading of the whole response, not a count of reviews:
        one solid thumb - up, down, or turned aside when it is mixed.
      -->
      <span class="glyph-thumb" data-tone={signal.tone}>
        <LikeIcon style="filled" />
      </span>
    {:else}
      <CheckIcon />
    {/if}
  </span>
  {/if}
</span>

<style lang="scss">
  .trakt-insight-signal-glyph {
    position: relative;
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;

    width: var(--glyph-size);
    height: var(--glyph-size);

    color: var(--glyph-color);
  }

  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    fill: none;
  }

  .glyph-arc {
    stroke: color-mix(in srgb, var(--color-foreground) 12%, transparent);

    &.is-filled {
      stroke: var(--glyph-color);
    }
  }

  .glyph-center {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;

    /*
      The icons sit on different amounts of padding inside their own boxes,
      so each is sized by its measured ink: about 8px from the centre on a
      32px glyph, inside the ring's 12px hole, so all three keep the same
      dark gap and none of them touches the ring.
    */
    :global(svg) {
      position: static;
      width: var(--glyph-icon-size);
      height: var(--glyph-icon-size);
    }

    /* Trivia's spark as drawn, sharp points and all; its ink spans 20 of
       its 24 units. */
    &[data-icon="match"] {
      --glyph-icon-size: calc(var(--glyph-size) * 0.6);
    }

    /*
      Centred on the thumb's weight, not its box: the hand is heavy and the
      tip thin, so the ink's mass sits at (12.55, 13.17) of 24. Box-centred
      it read low (cuff 1.9px from the ring, tip 3.8px); weight-centred the
      two are 2.5px and 2.8px. The nudge comes before the turn, so mixed and
      negative stay centred too.
    */
    &[data-icon="sentiment"] {
      --glyph-icon-size: calc(var(--glyph-size) * 0.42);

      .glyph-thumb {
        display: flex;

        :global(svg) {
          translate: calc(var(--glyph-icon-size) * -0.55 / 24)
            calc(var(--glyph-icon-size) * -1.17 / 24);
        }
      }

      .glyph-thumb[data-tone="mixed"] {
        transform: rotate(-90deg);
      }

      .glyph-thumb[data-tone="negative"] {
        transform: rotate(180deg);
      }
    }

    /* The check is a stroke: thicken it to the weight of the filled marks. */
    &[data-icon="reality"] {
      --glyph-icon-size: calc(var(--glyph-size) * 0.33);

      :global(svg path[stroke]) {
        stroke-width: 2.6;
      }
    }
  }

  /* The photo fills the hole less an even 1.5px dark gap on every side:
     the band is 4px, so 4 + 1.5 on both sides of the diameter. */
  .glyph-avatar {
    display: flex;
    width: calc(var(--glyph-size) - 11px);
    height: calc(var(--glyph-size) - 11px);
    border-radius: 50%;
    overflow: hidden;

    :global(img) {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .glyph-number {
    font-size: calc(var(--glyph-size) * 0.31);
    font-weight: 800;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
    line-height: 1;
    color: var(--color-text-primary);
  }
</style>
