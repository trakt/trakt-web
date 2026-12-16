<script lang="ts">
  import { YIR_RIBBONS } from "./yirPosters.ts";

  const { size }: { size: "hero" | "compact" } = $props();

  const COPIES = 3;
</script>

<div class="trakt-yir-poster-ribbons" data-size={size} aria-hidden="true">
  <div class="ribbons">
    {#each YIR_RIBBONS as posters, index (index)}
      <div
        class="ribbon"
        data-direction={index % 2 === 0 ? "forward" : "backward"}
      >
        {#each { length: COPIES }, copy (copy)}
          {#each posters as poster (poster.src)}
            <img
              class="ribbon-poster"
              src={poster.src}
              alt=""
              width="1200"
              height="1680"
              decoding="async"
              style="--poster-rotation: {poster.rotation}deg"
            />
          {/each}
        {/each}
      </div>
    {/each}
  </div>
</div>

<style>
  .trakt-yir-poster-ribbons {
    --poster-width: min(32cqi, 27cqb, var(--ni-180));
    --poster-gap: calc(var(--poster-width) * 0.08);
    --ribbon-cycle: calc((var(--poster-width) + var(--poster-gap)) * 4);

    container-type: size;
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;

    display: flex;
    align-items: center;
    justify-content: center;

    &[data-size="hero"] {
      mask-image: linear-gradient(black 80%, transparent);
    }

    &[data-size="compact"] {
      --poster-width: 43cqb;

      mask-image: linear-gradient(70deg, transparent, black 50%);

      &:dir(rtl) {
        mask-image: linear-gradient(-70deg, transparent, black 50%);
      }

      .ribbon-poster {
        border-radius: var(--border-radius-s);
        box-shadow: 0 var(--ni-2) var(--ni-8)
          color-mix(in srgb, var(--shade-1000) 50%, transparent);
      }
    }

    .ribbons {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: calc(var(--poster-gap) * 1.5);

      transform: rotate(-6deg);
    }

    .ribbon {
      display: flex;
      align-items: center;
      gap: var(--poster-gap);
      width: max-content;

      animation: ribbon-drift 200s linear infinite;

      &[data-direction="forward"] {
        translate: calc(var(--poster-width) * 0.1) 0;
      }

      &[data-direction="backward"] {
        translate: calc(var(--poster-width) * -0.25) 0;
        animation-direction: reverse;
      }
    }

    .ribbon-poster {
      width: var(--poster-width);
      height: auto;
      aspect-ratio: 1200 / 1680;
      object-fit: cover;

      border-radius: var(--border-radius-l);
      box-shadow: 0 var(--ni-4) var(--ni-16)
        color-mix(in srgb, var(--shade-1000) 50%, transparent);

      transform: rotate(var(--poster-rotation));
    }
  }

  @keyframes ribbon-drift {
    from {
      transform: translateX(calc(var(--ribbon-cycle) * -0.5));
    }

    to {
      transform: translateX(calc(var(--ribbon-cycle) * 0.5));
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .trakt-yir-poster-ribbons .ribbon {
      animation: none;
    }
  }
</style>
