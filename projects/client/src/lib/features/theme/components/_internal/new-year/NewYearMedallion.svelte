<script lang="ts">
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import clockUrl from "./assets/new-year-clock.webp";

  const RING = "M56 38.95A27.5 27.5 0 1 1 36.19 3.2";
  const LONG_STROKE = "M29.92 34.75L53.89 6.17";
  const SHORT_STROKE = "M16.93 27.11L35.82 42.96";
  const BACK_STROKE = "M56.69 18.31L42.49 35.24";
  const TICK_STROKE = "M26.88 22.41L23.36 19.45";

  const collapsed = (stroke: string) => {
    const start = stroke.slice(1, stroke.indexOf("L"));
    return `M${start}L${start}`;
  };

  const uid = $props.id();
  const isReducedMotion = useMedia(WellKnownMediaQuery.reducedMotion);
</script>

<div class="trakt-new-year-medallion">
  <div class="medallion-clock">
    <img class="clock-face" src={clockUrl} alt="" draggable="false" />

    <div class="clock-dial">
      <span class="clock-strike"></span>

      <svg class="clock-mark" viewBox="-4 -4 68 68" aria-hidden="true">
        <defs>
          <linearGradient
            id="{uid}-chrome"
            gradientUnits="userSpaceOnUse"
            x1="4"
            y1="0"
            x2="34"
            y2="60"
          >
            <stop class="chrome-highlight" offset="0" />
            <stop class="chrome-bright" offset="0.45" />
            <stop class="chrome-light" offset="1" />
          </linearGradient>
        </defs>

        {#if $isReducedMotion}
          <g stroke="url(#{uid}-chrome)">
            <path d={RING} />
            <path d={LONG_STROKE} />
            <path d={SHORT_STROKE} />
            <path d={BACK_STROKE} />
            <path d={TICK_STROKE} />
          </g>
        {:else}
          <g stroke="url(#{uid}-chrome)">
            <path class="mark-ring" pathLength="1" d={RING} opacity="0">
              <set attributeName="opacity" to="1" begin="3.1s" fill="freeze" />
              <animate
                attributeName="stroke-dashoffset"
                from="1.05"
                to="0"
                begin="3.1s"
                dur="0.9s"
                calcMode="spline"
                keySplines="0.65 0 0.35 1"
                fill="freeze"
              />
            </path>

            <g>
              <path d="M30 34L30 -2" stroke-width="3.4">
                <animate
                  attributeName="stroke-width"
                  to="6.4"
                  begin="2.6s"
                  dur="0.7s"
                  calcMode="spline"
                  keySplines="0.65 0 0.35 1"
                  fill="freeze"
                />
                <animate
                  attributeName="d"
                  to={SHORT_STROKE}
                  begin="2.6s"
                  dur="0.7s"
                  calcMode="spline"
                  keySplines="0.65 0 0.35 1"
                  fill="freeze"
                />
              </path>
            </g>

            <g transform="rotate(-90 30 30)">
              <animateTransform
                attributeName="transform"
                type="rotate"
                values="-90 30 30; 0 30 30"
                begin="0.8s"
                dur="1.6s"
                calcMode="spline"
                keySplines="0.45 0 0.2 1"
                fill="freeze"
              />
              <path d="M30 37L30 -20" stroke-width="2">
                <animate
                  attributeName="stroke-width"
                  to="6.4"
                  begin="2.6s"
                  dur="0.7s"
                  calcMode="spline"
                  keySplines="0.65 0 0.35 1"
                  fill="freeze"
                />
                <animate
                  attributeName="d"
                  to={LONG_STROKE}
                  begin="2.6s"
                  dur="0.7s"
                  calcMode="spline"
                  keySplines="0.65 0 0.35 1"
                  fill="freeze"
                />
              </path>
            </g>

            <circle
              class="hand-cap"
              cx="30"
              cy="30"
              r="3.2"
              fill="url(#{uid}-chrome)"
              stroke="none"
            >
              <animate
                attributeName="r"
                to="0"
                begin="2.6s"
                dur="0.5s"
                calcMode="spline"
                keySplines="0.65 0 0.35 1"
                fill="freeze"
              />
            </circle>

            <path d={collapsed(BACK_STROKE)} opacity="0">
              <set attributeName="opacity" to="1" begin="3.05s" fill="freeze" />
              <animate
                attributeName="d"
                to={BACK_STROKE}
                begin="3.05s"
                dur="0.45s"
                calcMode="spline"
                keySplines="0.2 0.7 0.2 1"
                fill="freeze"
              />
            </path>
            <path d={collapsed(TICK_STROKE)} opacity="0">
              <set attributeName="opacity" to="1" begin="3.2s" fill="freeze" />
              <animate
                attributeName="d"
                to={TICK_STROKE}
                begin="3.2s"
                dur="0.35s"
                calcMode="spline"
                keySplines="0.2 0.7 0.2 1"
                fill="freeze"
              />
            </path>
          </g>
        {/if}
      </svg>
    </div>
  </div>
</div>

<style>
  .trakt-new-year-medallion {
    --clock-size: calc(var(--centerpiece-size) * 1.1);

    position: relative;
    width: 100%;
    height: 100%;

    .medallion-clock {
      position: absolute;
      top: 50%;
      left: 50%;

      width: var(--clock-size);
      aspect-ratio: 1;
      transform: translate(-50%, -50%);
    }

    .clock-face {
      display: block;
      width: 100%;
      height: 100%;

      user-select: none;
      pointer-events: none;
    }

    .clock-dial {
      position: absolute;
      top: 50%;
      left: 50%;

      width: 100%;
      aspect-ratio: 1;
      transform: translate(-50%, -50%);
    }

    .clock-strike {
      position: absolute;
      inset: -12%;

      border-radius: 50%;
      background: radial-gradient(
        circle,
        color-mix(in srgb, var(--yellow-50) 24%, transparent) 0%,
        color-mix(in srgb, var(--yellow-200) 8%, transparent) 40%,
        transparent 68%
      );
      mix-blend-mode: screen;
      pointer-events: none;

      opacity: 0;
      animation: strike-flash 1100ms ease-out 2400ms both;
    }

    .clock-mark {
      position: absolute;
      top: 50%;
      left: 50%;

      width: 54%;
      height: 54%;
      transform: translate(-50%, -50%);

      overflow: visible;
      filter: drop-shadow(
        0 calc(var(--clock-size) * 0.006) calc(var(--clock-size) * 0.012)
          color-mix(in srgb, var(--shade-1000) 75%, transparent)
      );

      g {
        fill: none;
        stroke-width: 6.4;
        stroke-linecap: round;
        stroke-linejoin: round;
      }

      .mark-ring {
        stroke-dasharray: 1 1.1;
        stroke-dashoffset: 1.05;
      }

      .chrome-highlight {
        stop-color: var(--shade-50);
      }

      .chrome-bright {
        stop-color: var(--shade-80);
      }

      .chrome-light {
        stop-color: var(--shade-200);
      }
    }
  }

  @keyframes strike-flash {
    0% {
      opacity: 0;
      scale: 0.7;
    }
    30% {
      opacity: 1;
      scale: 0.95;
    }
    100% {
      opacity: 0;
      scale: 1.15;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .trakt-new-year-medallion .clock-strike {
      animation: none;
    }
  }
</style>
