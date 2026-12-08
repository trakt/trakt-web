<script lang="ts">
  import starsUrl from "./assets/new-year-stars.webp";
</script>

<div
  class="trakt-new-year-sky"
  aria-hidden="true"
  style="--stars-image: url({starsUrl})"
></div>

<style>
  .trakt-new-year-sky {
    --sky-zenith: color-mix(in oklch, var(--blue-900) 35%, var(--shade-1000));
    --sky-horizon: color-mix(in oklch, var(--blue-900) 75%, var(--shade-1000));

    position: absolute;
    inset: 0;
    z-index: var(--layer-background);

    background:
      radial-gradient(
        ellipse 90% 26% at 50% 100%,
        color-mix(in srgb, var(--orange-400) 16%, transparent) 0%,
        transparent 75%
      ),
      radial-gradient(
        ellipse 70% 45% at 50% 36%,
        color-mix(in srgb, var(--blue-800) 22%, transparent) 0%,
        transparent 70%
      ),
      radial-gradient(
        ellipse 110% 40% at 50% 100%,
        color-mix(in srgb, var(--blue-700) 30%, transparent) 0%,
        transparent 75%
      ),
      linear-gradient(180deg, var(--sky-zenith) 0%, var(--sky-horizon) 100%);

    animation: sky-in 900ms ease-out both;

    &::before {
      content: "";

      position: absolute;
      inset: 0;

      background: var(--stars-image) center top / cover no-repeat;
      mix-blend-mode: screen;
      mask-image: linear-gradient(180deg, black 0%, black 55%, transparent 90%);
      opacity: 0.6;
    }
  }

  @keyframes sky-in {
    from {
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .trakt-new-year-sky {
      animation: none;
    }
  }
</style>
