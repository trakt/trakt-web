<script lang="ts">
  import SummaryPoster from "$lib/components/summary/SummaryPoster.svelte";
  import type { ListMastheadPosters } from "./toListMastheadPosters.ts";

  const {
    posters,
    name,
  }: { posters: ListMastheadPosters; name: string } = $props();
</script>

{#if posters.middle}
  <div class="trakt-list-masthead-posters">
    {#if posters.start}
      <div class="fan-poster" data-side="start" aria-hidden="true">
        <SummaryPoster src={posters.start.url.medium} alt="" />
      </div>
    {/if}

    {#if posters.end}
      <div class="fan-poster" data-side="end" aria-hidden="true">
        <SummaryPoster src={posters.end.url.medium} alt="" />
      </div>
    {/if}

    <div class="fan-middle">
      <SummaryPoster src={posters.middle.url.medium} alt={name} isPriority />
    </div>
  </div>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-list-masthead-posters {
    --summary-poster-width: var(--poster-width);
    --summary-poster-radius: var(--border-radius-m);
    --fan-spread: calc(var(--poster-width) * 0.62);

    position: relative;
    width: var(--poster-width);
  }

  .fan-middle {
    position: relative;
    z-index: var(--layer-raised);

    &::before {
      content: "";

      position: absolute;
      inset: calc(-1.4 * var(--poster-overhang)) var(--ni-10) var(--ni-4);
      z-index: -1;

      border-radius: var(--border-radius-l);
      background: linear-gradient(
        180deg,
        color-mix(in srgb, var(--color-shadow) 60%, transparent) 0%,
        color-mix(in srgb, var(--color-shadow) 34%, transparent) 45%,
        color-mix(in srgb, var(--color-shadow) 12%, transparent) 78%,
        transparent 100%
      );
      filter: blur(var(--ni-16));

      pointer-events: none;
    }

    @include for-tablet-lg-and-below {
      &::before {
        display: none;
      }
    }
  }

  .fan-poster {
    position: absolute;
    inset-block-start: 0;
    inset-inline-start: 0;

    width: var(--poster-width);

    transform-origin: 50% 100%;

    &[data-side="start"] {
      transform: translateX(calc(-1 * var(--fan-spread))) rotate(-8deg)
        scale(0.84);
    }

    &[data-side="end"] {
      transform: translateX(var(--fan-spread)) rotate(8deg) scale(0.84);
    }
  }
</style>
