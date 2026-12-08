<script lang="ts" module>
  const twinkles = [
    { key: "tree-crown", x: 50.6, y: 33.5, delay: 0.2, duration: 2.4, size: 1 },
    { key: "tree-upper", x: 48.8, y: 42, delay: 1.1, duration: 3.1, size: 0.8 },
    {
      key: "tree-middle",
      x: 51.9,
      y: 50,
      delay: 0.6,
      duration: 2.7,
      size: 1.1,
    },
    { key: "tree-left", x: 47.6, y: 60, delay: 1.7, duration: 2.2, size: 0.9 },
    { key: "tree-right", x: 53.1, y: 66, delay: 0.9, duration: 3.4, size: 1 },
    { key: "tree-base", x: 49.4, y: 75, delay: 2.2, duration: 2.6, size: 1.2 },
    { key: "lights-west", x: 33, y: 56, delay: 1.4, duration: 2.9, size: 0.8 },
    { key: "lights-east", x: 64, y: 57, delay: 0.4, duration: 2.5, size: 0.8 },
    { key: "carousel", x: 70, y: 70, delay: 1.9, duration: 3.2, size: 1 },
  ];

  const candles = [
    {
      key: "west-upper",
      x: 10.4,
      y: 68.8,
      width: 0.85,
      height: 2.5,
      duration: 3.3,
      delay: 0.8,
    },
    {
      key: "west-hall",
      x: 16,
      y: 69.8,
      width: 0.7,
      height: 2.8,
      duration: 2.6,
      delay: 1.9,
    },
    {
      key: "west-shop",
      x: 16.8,
      y: 79.9,
      width: 0.75,
      height: 3.8,
      duration: 3.9,
      delay: 0.5,
    },
    {
      key: "west-lane",
      x: 21.3,
      y: 68.8,
      width: 0.8,
      height: 2.6,
      duration: 2.7,
      delay: 2.3,
    },
    {
      key: "arcade-left",
      x: 24.4,
      y: 80.5,
      width: 1.6,
      height: 5.5,
      duration: 3.5,
      delay: 0.1,
    },
    {
      key: "arcade-right",
      x: 27,
      y: 69.8,
      width: 0.8,
      height: 2.8,
      duration: 2.4,
      delay: 1,
    },
    {
      key: "market-stall",
      x: 31.9,
      y: 75.7,
      width: 1,
      height: 1.8,
      duration: 3,
      delay: 1.7,
    },
    {
      key: "west-front",
      x: 15.1,
      y: 96.4,
      width: 1.1,
      height: 3.9,
      duration: 3.1,
      delay: 1.4,
    },
    {
      key: "east-shop",
      x: 82.7,
      y: 81.3,
      width: 1.4,
      height: 5.3,
      duration: 3.6,
      delay: 1.5,
    },
    {
      key: "east-gable",
      x: 84,
      y: 58.4,
      width: 0.7,
      height: 2.8,
      duration: 2.5,
      delay: 0.2,
    },
    {
      key: "east-dormer",
      x: 85.6,
      y: 56.7,
      width: 0.7,
      height: 3.9,
      duration: 3.2,
      delay: 2,
    },
    {
      key: "east-upper",
      x: 94.7,
      y: 58,
      width: 1.5,
      height: 2.7,
      duration: 4.1,
      delay: 0.9,
    },
    {
      key: "east-corner",
      x: 98.4,
      y: 52.3,
      width: 0.6,
      height: 4.2,
      duration: 2.9,
      delay: 1.6,
    },
    {
      key: "east-front",
      x: 86.4,
      y: 96.1,
      width: 1.4,
      height: 3.4,
      duration: 3.3,
      delay: 0.6,
    },
    {
      key: "east-door",
      x: 92.7,
      y: 98.1,
      width: 1.3,
      height: 3.7,
      duration: 2.8,
      delay: 1.2,
    },
  ];
</script>

<script lang="ts">
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import sleighUrl from "./assets/christmas-sleigh.webp";
  import squareLargeUrl from "./assets/christmas-square-2x.webp";
  import squareFrontUrl from "./assets/christmas-square-front.webp";
  import squareUrl from "./assets/christmas-square.webp";
  import treeDarkUrl from "./assets/christmas-tree-dark.webp";
  import { sleighFlight } from "./sleighFlight";

  const uid = $props.id();
  const isReducedMotion = useMedia(WellKnownMediaQuery.reducedMotion);

  let lane = $state<HTMLElement>();
</script>

<div class="trakt-christmas-square" aria-hidden="true">
  <div class="square-scene">
    <img
      class="scene-image"
      src={squareUrl}
      srcset="{squareUrl} 1800w, {squareLargeUrl} 3168w"
      sizes="max(100vw, 240vh)"
      alt=""
      decoding="async"
    />

    <img class="scene-tree-dark" src={treeDarkUrl} alt="" decoding="async" />

    <div class="scene-glow"></div>

    {#each candles as candle (candle.key)}
      <span
        class="scene-candle"
        style="--candle-x: {candle.x}%; --candle-y: {candle.y}%; --candle-width: {candle.width}%; --candle-height: {candle.height}%; --candle-duration: {candle.duration}s; --candle-delay: {candle.delay}s"
      ></span>
    {/each}

    {#each twinkles as twinkle (twinkle.key)}
      <span
        class="scene-twinkle"
        style="--twinkle-x: {twinkle.x}%; --twinkle-y: {twinkle.y}%; --twinkle-delay: {twinkle.delay}s; --twinkle-duration: {twinkle.duration}s; --twinkle-size: {twinkle.size}"
      ></span>
    {/each}

    <span class="star-spill"></span>

    <span class="sleigh-lane" bind:this={lane}></span>
    {#if lane && !$isReducedMotion}
      <canvas class="sleigh-flight" use:sleighFlight={{ src: sleighUrl, lane }}
      ></canvas>
    {/if}

    <div class="tree-star">
      <span class="star-trail"></span>
      <span class="star-bloom"></span>
      <span class="star-stem"></span>
      <span class="star-core"></span>
      <svg class="star-mark" viewBox="-4 -4 68 68">
        <defs>
          <linearGradient id="{uid}-light" x1="0" y1="0" x2="0.45" y2="1">
            <stop class="light-white" offset="0" />
            <stop class="light-warm" offset="0.6" />
            <stop class="light-white" offset="1" />
          </linearGradient>
        </defs>
        <g class="mark-edge">
          <path d="M56 38.95A27.5 27.5 0 1 1 36.19 3.2" />
          <path
            d="M16.93 27.11L35.82 42.96M29.92 34.75L53.89 6.17M56.69 18.31L42.49 35.24M26.88 22.41L23.36 19.45"
          />
        </g>
        <g stroke="url(#{uid}-light)">
          <path d="M56 38.95A27.5 27.5 0 1 1 36.19 3.2" />
          <path
            d="M16.93 27.11L35.82 42.96M29.92 34.75L53.89 6.17M56.69 18.31L42.49 35.24M26.88 22.41L23.36 19.45"
          />
        </g>
      </svg>
    </div>

    <img class="scene-front" src={squareFrontUrl} alt="" decoding="async" />
  </div>
</div>

<style>
  .trakt-christmas-square {
    position: absolute;
    inset: 0;
    overflow: hidden;
    container-type: size;

    z-index: var(--layer-background);

    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--blue-900) 35%, var(--shade-1000)) 0%,
      color-mix(in srgb, var(--blue-900) 80%, var(--shade-1000)) 45%,
      var(--blue-900) 100%
    );

    .square-scene {
      --scene-ratio: 3168 / 1344;
      --tree-tip-y: 0.261;
      --star-room: min(10.2dvh, var(--ni-104), 13cqw);
      --copy-room: calc(
        clamp(var(--ni-64), 10cqh, var(--ni-112)) + var(--ni-160) +
          var(--star-room)
      );
      --tree-y: min(calc(var(--copy-room) + var(--ni-24)), 58cqh);
      --cover-height: calc(100cqw / (var(--scene-ratio)));
      --scene-height: max(
        calc((100cqh - var(--tree-y)) / (1 - var(--tree-tip-y))),
        var(--cover-height)
      );
      --scene-width: calc(var(--scene-height) * var(--scene-ratio));
    }

    .square-scene {
      position: absolute;
      left: 50%;
      top: max(
        calc(100cqh - var(--scene-height)),
        calc(var(--tree-y) - var(--scene-height) * var(--tree-tip-y))
      );

      height: var(--scene-height);
      aspect-ratio: var(--scene-ratio);
      transform: translateX(-50%);

      container-type: size;

      animation: scene-rise 1400ms cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    .scene-image {
      position: absolute;
      inset: 0;

      width: 100%;
      height: 100%;

      mask-image: linear-gradient(180deg, transparent 0%, black 22%);
    }

    .scene-front {
      position: absolute;
      top: 0;
      left: 0;

      width: 100%;
      height: 78%;

      pointer-events: none;
    }

    .scene-tree-dark {
      position: absolute;
      left: 38.98%;
      top: 21.95%;

      width: 22%;
      height: 72.02%;

      opacity: 0;
      animation: tree-lights-on 1600ms ease-out 1850ms both;
    }

    .scene-glow {
      position: absolute;
      left: 50%;
      top: 58%;

      width: 53%;
      height: 50%;
      transform: translate(-50%, -50%);

      background: radial-gradient(
        ellipse,
        color-mix(in srgb, var(--orange-300) 35%, transparent) 0%,
        transparent 65%
      );
      mix-blend-mode: screen;

      animation: glow-breathe 5s ease-in-out 1400ms infinite alternate both;
    }

    .scene-candle {
      position: absolute;
      left: var(--candle-x);
      top: var(--candle-y);

      width: calc(var(--candle-width) * 2.6);
      height: calc(var(--candle-height) * 1.8);
      transform: translate(-50%, -50%);

      border-radius: 50%;
      background: radial-gradient(
        ellipse closest-side,
        color-mix(in srgb, var(--yellow-100) 70%, transparent) 0%,
        color-mix(in srgb, var(--orange-300) 45%, transparent) 45%,
        transparent 100%
      );
      mix-blend-mode: screen;

      opacity: 0.6;
      animation: candle-flicker var(--candle-duration) ease-in-out
        var(--candle-delay) infinite;
    }

    .scene-twinkle {
      --twinkle-box: calc(4cqh * var(--twinkle-size));

      position: absolute;
      left: var(--twinkle-x);
      top: var(--twinkle-y);

      width: var(--twinkle-box);
      height: var(--twinkle-box);
      transform: translate(-50%, -50%);

      background:
        radial-gradient(
          circle,
          var(--shade-10) 0%,
          color-mix(in srgb, var(--yellow-200) 80%, transparent) 12%,
          transparent 40%
        ),
        linear-gradient(
          90deg,
          transparent 47%,
          var(--yellow-50) 50%,
          transparent 53%
        ),
        linear-gradient(
          0deg,
          transparent 47%,
          var(--yellow-50) 50%,
          transparent 53%
        );
      mask-image: radial-gradient(circle, black 15%, transparent 70%);
      mix-blend-mode: screen;

      opacity: 0;
      animation: twinkle var(--twinkle-duration) ease-in-out
        calc(3s + var(--twinkle-delay)) infinite;
    }

    .tree-star {
      --star-size: min(11cqh, var(--ni-112), 11dvh);

      position: absolute;
      left: 50.15%;
      top: calc(26.9% - 0.27 * var(--star-size));

      width: var(--star-size);
      aspect-ratio: 1;
      transform: translate(-50%, -66%);

      animation: star-fall 1800ms linear 600ms both;
    }

    .star-trail {
      position: absolute;
      left: 50%;
      bottom: 50%;

      width: 22%;
      height: 600%;
      transform: translateX(-50%);
      transform-origin: 50% 100%;

      background: linear-gradient(
        180deg,
        transparent 0%,
        color-mix(in srgb, var(--yellow-300) 25%, transparent) 45%,
        color-mix(in srgb, var(--yellow-100) 80%, transparent) 88%,
        var(--shade-10) 100%
      );
      mask-image: linear-gradient(
        90deg,
        transparent 0%,
        black 40%,
        black 60%,
        transparent 100%
      );
      mix-blend-mode: screen;
      filter: blur(var(--ni-2));

      opacity: 0;
      animation: trail-fade 1800ms linear 600ms both;
    }

    .star-spill {
      position: absolute;
      left: 50.15%;
      top: calc(22.4% - 0.27 * min(11cqh, var(--ni-112), 11dvh));

      width: 6.1%;
      height: 19%;
      transform: translateX(-50%);

      mask-image: linear-gradient(180deg, transparent 0%, black 22%);
      mix-blend-mode: screen;

      animation: spill-in 1200ms ease-out 1850ms both;

      &::before {
        content: "";

        position: absolute;
        inset: 0;

        background: radial-gradient(
          ellipse 50% 50% at 50% 24%,
          color-mix(in srgb, var(--yellow-100) 50%, transparent) 0%,
          color-mix(in srgb, var(--orange-300) 22%, transparent) 45%,
          transparent 100%
        );

        animation: spill-pulse 2.6s ease-in-out 3.2s infinite alternate-reverse;
      }
    }

    .star-stem {
      position: absolute;
      left: 50%;
      top: 70%;

      width: 6%;
      height: 23%;
      transform: translateX(-50%);

      border-radius: 50%;
      background: linear-gradient(
        180deg,
        var(--yellow-50) 0%,
        color-mix(in srgb, var(--yellow-100) 70%, transparent) 35%,
        color-mix(in srgb, var(--orange-300) 25%, transparent) 70%,
        transparent 100%
      );
      filter: blur(0.6px);
      mix-blend-mode: screen;
    }

    .star-bloom {
      position: absolute;
      inset: -150%;

      mix-blend-mode: screen;

      animation: bloom-in 1400ms ease-out 1850ms both;

      &::before {
        content: "";

        position: absolute;
        inset: 0;

        border-radius: 50%;
        background: radial-gradient(
          circle,
          color-mix(in srgb, var(--yellow-100) 55%, transparent) 0%,
          color-mix(in srgb, var(--yellow-300) 28%, transparent) 14%,
          color-mix(in srgb, var(--orange-300) 14%, transparent) 34%,
          transparent 62%
        );

        animation: bloom-breathe 2.6s ease-in-out 3250ms infinite
          alternate-reverse;
      }
    }

    .star-core {
      position: absolute;
      inset: -20%;

      border-radius: 50%;
      background: radial-gradient(
        circle,
        color-mix(in srgb, var(--yellow-100) 22%, transparent) 0%,
        color-mix(in srgb, var(--yellow-100) 16%, transparent) 30%,
        color-mix(in srgb, var(--yellow-300) 8%, transparent) 55%,
        transparent 72%
      );
      mix-blend-mode: screen;
      filter: blur(var(--ni-2));

      animation: core-shimmer 4.2s ease-in-out 3.2s infinite;
    }

    .star-mark {
      position: absolute;
      left: 50%;
      top: 50%;

      width: 62%;
      aspect-ratio: 1;
      transform: translate(-50%, -50%);

      overflow: visible;
      filter: drop-shadow(
        0 0 calc(var(--star-size) * 0.025)
          color-mix(in srgb, var(--yellow-300) 45%, transparent)
      );

      g {
        fill: none;
        stroke-width: 5;
        stroke-linecap: round;
        stroke-linejoin: round;
      }

      .mark-edge {
        stroke: var(--yellow-300);
        stroke-width: 7.5;
        opacity: 0.7;
      }

      .light-white {
        stop-color: var(--shade-10);
      }

      .light-warm {
        stop-color: var(--yellow-100);
      }
    }

    .sleigh-lane {
      position: absolute;
      top: calc(26.1% - var(--star-room) * 0.55);
      left: 0;
    }

    .sleigh-flight {
      position: absolute;
      inset: 0;

      width: 100%;
      height: 100%;
    }
  }

  @keyframes scene-rise {
    from {
      opacity: 0;
      translate: 0 4%;
    }
  }

  @keyframes glow-breathe {
    from {
      opacity: 0.55;
    }
    to {
      opacity: 1;
    }
  }

  @keyframes candle-flicker {
    0%,
    100% {
      opacity: 0.55;
      scale: 1;
    }
    9% {
      opacity: 0.8;
    }
    17% {
      opacity: 0.45;
      scale: 0.96;
    }
    26% {
      opacity: 0.75;
    }
    41% {
      opacity: 0.6;
      scale: 1.03;
    }
    48% {
      opacity: 0.9;
    }
    57% {
      opacity: 0.5;
      scale: 0.97;
    }
    71% {
      opacity: 0.7;
    }
    83% {
      opacity: 0.4;
      scale: 1.02;
    }
    91% {
      opacity: 0.85;
    }
  }

  @keyframes twinkle {
    0%,
    100% {
      opacity: 0;
      scale: 0.4;
    }
    50% {
      opacity: 1;
      scale: 1;
    }
  }

  @keyframes star-fall {
    0% {
      translate: 0 -80vh;
      animation-timing-function: cubic-bezier(0.45, 0, 0.85, 0.55);
    }
    70% {
      translate: 0 0;
      animation-timing-function: cubic-bezier(0.2, 0.8, 0.4, 1);
    }
    82% {
      translate: 0 -4%;
      animation-timing-function: cubic-bezier(0.5, 0, 0.6, 1);
    }
    100% {
      translate: 0 0;
    }
  }

  @keyframes trail-fade {
    0%,
    62% {
      opacity: 1;
      scale: 1 1;
    }
    76%,
    100% {
      opacity: 0;
      scale: 1 0.15;
    }
  }

  @keyframes bloom-in {
    0% {
      opacity: 0;
      scale: 0.6;
    }
    25% {
      opacity: 1;
      scale: 1.3;
    }
    100% {
      opacity: 1;
      scale: 1;
    }
  }

  @keyframes bloom-breathe {
    from {
      opacity: 0.8;
    }
    to {
      opacity: 1;
    }
  }

  @keyframes tree-lights-on {
    0% {
      opacity: 1;
    }
    12% {
      opacity: 0.55;
    }
    20% {
      opacity: 0.9;
    }
    34% {
      opacity: 0.3;
    }
    44% {
      opacity: 0.6;
    }
    100% {
      opacity: 0;
    }
  }

  @keyframes spill-in {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @keyframes spill-pulse {
    from {
      opacity: 0.75;
    }
    to {
      opacity: 1;
    }
  }

  @keyframes core-shimmer {
    0%,
    100% {
      opacity: 1;
    }
    30% {
      opacity: 0.85;
    }
    55% {
      opacity: 0.95;
    }
    80% {
      opacity: 0.8;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .trakt-christmas-square {
      .square-scene,
      .scene-glow,
      .scene-twinkle,
      .scene-candle,
      .tree-star,
      .star-bloom,
      .star-bloom::before,
      .star-spill::before,
      .star-trail,
      .star-spill,
      .star-core,
      .scene-tree-dark {
        animation: none;
      }
    }
  }
</style>
