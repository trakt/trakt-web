<script lang="ts">
  import { languageTag } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import { prefersReducedMotion } from "$lib/utils/devices/prefersReducedMotion.ts";
  import { toGroupedNumber } from "$lib/utils/formatting/number/toGroupedNumber.ts";
  import DelightCard from "../DelightCard.svelte";
  import type { Milestone } from "../models/Milestone.ts";
  import type { SavedWatch } from "../models/SavedWatch.ts";
  import { MotionCurve } from "../MotionCurve.ts";
  import { MotionSpring } from "../MotionSpring.ts";
  import { playMotion } from "../playMotion.ts";
  import { vibrate } from "../vibrate.ts";
  import { toTrajectory } from "./toTrajectory.ts";
  import { toWheels } from "./toWheels.ts";

  const ROLL_DELAY = 520;
  const ROLL_DURATION = 300;
  const ROLL_GAP = 90;
  const DOT_COUNT = 14;
  const DOT_LIFE = 0.8;
  const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
  const DOT_COLORS = [
    "var(--purple-500)",
    "var(--yellow-400)",
    "var(--red-400)",
    "var(--blue-400)",
  ];

  const {
    milestone,
    watch,
    onclose,
  }: { milestone: Milestone; watch: SavedWatch; onclose: () => void } =
    $props();

  const wheels = $derived(
    toWheels(
      toGroupedNumber(milestone.count - 1, languageTag()),
      toGroupedNumber(milestone.count, languageTag()),
    ),
  );

  let dots = $state<HTMLElement>();

  const roll = (element: HTMLElement) => {
    if (prefersReducedMotion()) return;

    const strips = [...element.querySelectorAll(".wheel-strip")].toReversed();
    strips.forEach((strip, order) => {
      const isLast = order === strips.length - 1;
      playMotion({
        element: strip,
        keyframes: [{ transform: "none" }, { transform: "translateY(-50%)" }],
        options: {
          delay: ROLL_DELAY + order * ROLL_GAP,
          duration: isLast ? MotionSpring.bouncy.duration : ROLL_DURATION,
          easing: isLast ? MotionSpring.bouncy.easing : MotionCurve.inOut,
          fill: "both",
        },
      });
    });

    const peak = ROLL_DELAY + strips.length * ROLL_GAP + 60;
    const timer = setTimeout(() => vibrate([8, 30, 8, 30, 18]), peak);

    dots?.querySelectorAll(".milestone-dot").forEach((dot, index) => {
      const angle = index * GOLDEN_ANGLE;
      const speed = 270 * (index % 5 === 0 ? 0.8 : 1);
      playMotion({
        element: dot,
        keyframes: toTrajectory({
          velocityX: Math.cos(angle) * speed,
          velocityY: Math.sin(angle) * speed - 90,
          gravity: 420,
          lifeSeconds: DOT_LIFE,
        }),
        options: { duration: DOT_LIFE * 1000, delay: peak },
      });
    });

    return () => clearTimeout(timer);
  };
</script>

<DelightCard {onclose}>
  <div class="trakt-milestone">
    <div class="milestone-counter" aria-hidden="true" {@attach roll}>
      {#each wheels as wheel, index (index)}
        <span class="milestone-wheel" class:is-separator={!wheel.isDigit}>
          <span class="wheel-strip">
            <span>{wheel.from}</span>
            <span>{wheel.to}</span>
          </span>
        </span>
      {/each}
      <span class="milestone-dots" bind:this={dots}>
        {#each { length: DOT_COUNT } as _, index (index)}
          <span
            class="milestone-dot"
            class:is-big={index % 5 === 0}
            style:--dot-color={DOT_COLORS.at(index % DOT_COLORS.length)}
          ></span>
        {/each}
      </span>
    </div>
    <div class="milestone-text">
      <p class="bold">
        {milestone.type === "movie"
          ? m.text_delight_movies_watched()
          : m.text_delight_episodes_watched()}
      </p>
      <p class="secondary small ellipsis">
        {m.text_delight_latest_watch({ title: watch.media.title })}
      </p>
    </div>
  </div>
</DelightCard>

<style>
  .trakt-milestone {
    --wheel-height: var(--ni-48);

    display: flex;
    align-items: center;
    gap: var(--gap-s);
    min-width: 0;
  }

  .milestone-counter {
    position: relative;
    display: flex;
    flex-shrink: 0;
    direction: ltr;
  }

  .milestone-wheel {
    width: var(--ni-26);
    height: var(--wheel-height);
    overflow: hidden;
    text-align: center;

    &.is-separator {
      width: var(--ni-12);
    }
  }

  .wheel-strip {
    display: block;
    transform: translateY(-50%);

    > span {
      display: block;
      height: var(--wheel-height);

      color: var(--color-delight-accent);
      font-size: var(--ni-40);
      font-weight: 800;
      line-height: var(--wheel-height);
      font-variant-numeric: tabular-nums;
    }
  }

  .milestone-text {
    min-width: 0;
  }

  .milestone-dots {
    position: absolute;
    top: 50%;
    left: var(--ni-12);
    pointer-events: none;
  }

  .milestone-dot {
    --dot-size: var(--ni-6);

    position: absolute;
    width: var(--dot-size);
    height: var(--dot-size);
    margin: calc(var(--dot-size) / -2);
    border-radius: 50%;
    background-color: var(--dot-color);
    opacity: 0;

    &.is-big {
      --dot-size: var(--ni-10);
    }
  }
</style>
