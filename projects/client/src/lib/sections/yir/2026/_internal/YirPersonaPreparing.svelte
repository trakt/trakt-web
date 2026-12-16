<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import { getLocale } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages.ts";
  import { toGroupedNumber } from "$lib/utils/formatting/number/toGroupedNumber";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import { radarPoint } from "./cards/radarPoint";
  import { radarPolygon } from "./cards/radarPolygon";
  import { yirBeats } from "./persona/yirBeats";
  import type { YirPersonaPreparingProps } from "./YirPersonaPreparingProps";

  const RADIUS = 46;
  const RINGS = [0.33, 0.66, 1];
  const AXES = [0, 1, 2, 3, 4, 5];
  const FRAMES = [
    [0.72, 0.46, 0.84, 0.52, 0.78, 0.4],
    [0.58, 0.62, 0.7, 0.68, 0.6, 0.56],
    [0.8, 0.5, 0.6, 0.44, 0.7, 0.66],
    [0.64, 0.7, 0.78, 0.6, 0.5, 0.48],
  ].map((values) => radarPolygon(values.map((value) => RADIUS * value)));

  const isReducedMotion = useMedia(WellKnownMediaQuery.reducedMotion);

  const { year, detail, isDelayed, onyearsofar }: YirPersonaPreparingProps =
    $props();

  const locale = getLocale();

  const totals = $derived(
    detail && detail.stats.all.playCounts.total > 0
      ? [
          {
            key: "hours",
            value: Math.round(detail.stats.all.minutes.total / 60),
            label: m.yir_2026_reel_hours(),
          },
          {
            key: "plays",
            value: detail.stats.all.playCounts.total,
            label: m.yir_2026_highlight_plays(),
          },
        ]
      : [],
  );
</script>

<section
  class="trakt-yir-persona-preparing"
  class:is-delayed={isDelayed}
  aria-live="polite"
>
  <div class="preparing-deck" aria-hidden="true">
    <div class="preparing-card is-under"></div>
    <div class="preparing-card is-top">
      <svg viewBox="0 0 200 280" fill="none" stroke="currentColor">
        <rect x="12" y="12" width="176" height="256" rx="10" />
        <svg x="30" y="70" width="140" height="140" viewBox="0 0 100 100">
          {#each RINGS as ring (ring)}
            <polygon points={radarPolygon(AXES.map(() => RADIUS * ring))} />
          {/each}
          {#each AXES as axis (axis)}
            {@const end = radarPoint({
              radius: RADIUS,
              index: axis,
              count: AXES.length,
            })}
            <line x1="50" y1="50" x2={end.x} y2={end.y} />
          {/each}
          <polygon class="preparing-radar" points={FRAMES.at(0)}>
            {#if !isDelayed && !$isReducedMotion}
              <animate
                attributeName="points"
                values={[...FRAMES, FRAMES.at(0)].join(";")}
                dur="{yirBeats(80)}ms"
                repeatCount="indefinite"
                calcMode="spline"
                keySplines={FRAMES.map(() => "0.45 0 0.55 1").join(";")}
              />
            {/if}
          </polygon>
        </svg>
      </svg>
    </div>
  </div>

  <div class="preparing-copy">
    <span class="preparing-kicker">
      <span class="preparing-pulse"></span>
      {m.yir_2026_persona_preparing()}
    </span>
    <h1 class="preparing-title">
      {isDelayed
        ? m.yir_2026_persona_delayed()
        : m.yir_2026_persona_preparing_title({ year: String(year) })}
    </h1>
    <p class="preparing-body">
      {isDelayed
        ? m.yir_2026_persona_delayed_body()
        : m.yir_2026_persona_preparing_body()}
    </p>

    {#if totals.length > 0}
      <dl class="preparing-totals">
        {#each totals as total (total.key)}
          <div>
            <dt>{total.label}</dt>
            <dd>{toGroupedNumber(total.value, locale)}</dd>
          </div>
        {/each}
      </dl>

      {#if isDelayed}
        <Button
          label={m.yir_2026_persona_year_so_far()}
          color="purple"
          variant="secondary"
          onclick={onyearsofar}
        >
          {m.yir_2026_persona_year_so_far()}
        </Button>
      {/if}
    {/if}
  </div>
</section>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  @mixin side-by-side {
    --preparing-card-width: clamp(var(--ni-120), 38dvh, var(--ni-300));

    flex-direction: row-reverse;
    gap: clamp(var(--ni-32), 6vw, var(--ni-104));
    text-align: start;

    .preparing-copy {
      align-items: flex-start;
    }
  }

  .trakt-yir-persona-preparing {
    --preparing-card-width: clamp(var(--ni-120), 24dvh, var(--ni-200));

    box-sizing: border-box;
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: clamp(var(--ni-16), 4dvh, var(--ni-40));
    padding: calc(var(--ni-104) + env(safe-area-inset-top, 0px)) var(--ni-24)
      var(--ni-32);
    background:
      radial-gradient(
        70% 90% at 50% 0%,
        color-mix(in srgb, var(--color-yir-accent) 22%, transparent),
        transparent 70%
      ),
      var(--color-yir-background);
    color: var(--color-yir-text-primary);
    text-align: center;

    @include for-tablet-lg {
      @include side-by-side;
    }

    @include for-desktop {
      @include side-by-side;
    }
  }

  .preparing-deck {
    position: relative;
    flex-shrink: 0;
    width: var(--preparing-card-width);
    aspect-ratio: 5 / 7;
  }

  .preparing-card {
    position: absolute;
    inset: 0;
    border-radius: var(--border-radius-xl);
    background: var(--color-yir-surface-raised);
    box-shadow: var(--shadow-floating);
    animation: preparing-shuffle calc(var(--yir-beat) * 140) ease-in-out
      infinite;

    &.is-under {
      background: var(--color-yir-surface);
      animation-name: preparing-shuffle-under;
    }

    &.is-top {
      overflow: hidden;
      color: var(--color-yir-accent);

      svg {
        width: 100%;
        height: 100%;
        stroke-width: 1;
        stroke-opacity: 0.45;
      }
    }
  }

  .preparing-radar {
    fill: color-mix(in srgb, var(--color-yir-accent) 18%, transparent);
    stroke-opacity: 1;
  }

  .preparing-copy {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: clamp(var(--ni-8), 1.6dvh, var(--ni-16));
    max-width: var(--ni-480);
  }

  .preparing-kicker {
    display: flex;
    align-items: center;
    gap: var(--ni-8);
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--color-yir-text-accent);
  }

  .preparing-pulse {
    width: var(--ni-6);
    height: var(--ni-6);
    border-radius: 50%;
    background: currentColor;
    animation: preparing-pulse calc(var(--yir-beat) * 12) ease-in-out infinite;
  }

  .preparing-title {
    margin: 0;
    font-family: var(--yir-font-display);
    font-size: clamp(var(--ni-32), min(9vw, 8dvh), var(--ni-80));
    line-height: 0.95;
    overflow-wrap: break-word;
  }

  .preparing-body {
    margin: 0;
    font-size: var(--font-size-title);
    color: var(--color-yir-text-secondary);
  }

  .preparing-totals {
    display: flex;
    gap: var(--ni-32);
    margin: var(--ni-8) 0 0;

    div {
      display: flex;
      flex-direction: column-reverse;
    }

    dt {
      font-size: var(--font-size-tag);
      color: var(--color-yir-text-muted);
    }

    dd {
      margin: 0;
      font-family: var(--yir-font-display);
      font-size: clamp(var(--ni-32), min(7vw, 6dvh), var(--ni-64));
      line-height: 1;
      color: var(--color-yir-accent);
      font-variant-numeric: tabular-nums;
    }
  }

  .trakt-yir-persona-preparing.is-delayed {
    .preparing-card,
    .preparing-pulse {
      animation: none;
    }

    .preparing-card.is-under {
      transform: rotate(4deg) translate(var(--ni-8), var(--ni-4));
    }
  }

  @keyframes preparing-shuffle {
    0%,
    100% {
      transform: rotate(-2deg) translateY(0);
    }
    50% {
      transform: rotate(1deg) translateY(calc(var(--ni-2) * -1));
    }
  }

  @keyframes preparing-shuffle-under {
    0%,
    100% {
      transform: rotate(4deg) translate(var(--ni-8), var(--ni-4));
    }
    50% {
      transform: rotate(2deg) translate(var(--ni-4), var(--ni-2));
    }
  }

  @keyframes preparing-pulse {
    0%,
    100% {
      opacity: 1;
    }
    50% {
      opacity: 0.25;
    }
  }
</style>
