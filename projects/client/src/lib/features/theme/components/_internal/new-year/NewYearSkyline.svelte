<script lang="ts">
  import SplashScene from "../splash/SplashScene.svelte";
  import skylineLargeUrl from "./assets/new-year-skyline-2x.webp";
  import skylineUrl from "./assets/new-year-skyline.webp";
</script>

<SplashScene height="clamp(var(--ni-144), 30vh, var(--ni-380))">
  <div
    class="trakt-new-year-skyline"
    style="--skyline-image: image-set(url({skylineUrl}) 1x, url({skylineLargeUrl}) 2x)"
  >
    <span class="skyline-beam" data-side="start"></span>
    <span class="skyline-beam" data-side="end"></span>
    <div class="skyline-city"></div>
    <span class="skyline-haze"></span>
  </div>
</SplashScene>

<style>
  .trakt-new-year-skyline {
    position: absolute;
    inset: 0;

    .skyline-beam {
      position: absolute;
      bottom: 30%;

      height: 180%;
      aspect-ratio: 2 / 5;
      translate: calc(var(--rtl-sign) * -50%) 0;

      background: conic-gradient(
        from -6deg at 50% 100%,
        transparent 0deg,
        color-mix(in srgb, var(--blue-50) 22%, transparent) 4.5deg,
        color-mix(in srgb, var(--blue-50) 22%, transparent) 7.5deg,
        transparent 12deg
      );
      mask-image: linear-gradient(0deg, black 0%, black 10%, transparent 90%);
      transform-origin: 50% 100%;
      mix-blend-mode: screen;

      &[data-side="start"] {
        inset-inline-start: 18%;

        animation: beam-sweep 11s ease-in-out infinite alternate;
      }

      &[data-side="end"] {
        inset-inline-end: 18%;
        translate: calc(var(--rtl-sign) * 50%) 0;

        animation: beam-sweep 13s ease-in-out -6s infinite alternate-reverse;
      }
    }

    .skyline-city {
      position: absolute;
      bottom: 0;
      left: 50%;

      height: 100%;
      aspect-ratio: 6089 / 1249;
      transform: translateX(-50%);

      background: var(--skyline-image) center bottom / 100% 100% no-repeat;

      &::before,
      &::after {
        content: "";

        position: absolute;
        inset: 0;

        background: inherit;
        scale: -1 1;
      }

      &::before {
        translate: -100% 0;
      }

      &::after {
        translate: 100% 0;
      }
    }

    .skyline-haze {
      position: absolute;
      inset: auto 0 0;
      height: 45%;

      background: linear-gradient(
        0deg,
        color-mix(in oklch, var(--blue-900) 55%, var(--shade-1000)) 0%,
        color-mix(in srgb, var(--blue-900) 35%, transparent) 45%,
        transparent 100%
      );
      pointer-events: none;
    }
  }

  @keyframes beam-sweep {
    from {
      rotate: -24deg;
    }
    to {
      rotate: 18deg;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .trakt-new-year-skyline .skyline-beam {
      animation: none;
      rotate: -12deg;
    }
  }
</style>
