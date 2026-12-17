<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import YirRailDots from "./YirRailDots.svelte";
  import type { YirPosterRailProps } from "./YirPosterRailProps.ts";
  import type { YirRailProgress } from "./YirRailProgress.ts";
  import { trackRailProgress } from "./trackRailProgress.ts";

  const { id, items, startRank, meta }: YirPosterRailProps = $props();

  let progress = $state<YirRailProgress | null>(null);
</script>

<div class="trakt-yir-poster-rail">
  <ol
    {id}
    class="rail-list"
    data-scroll-rail
    use:trackRailProgress={(value) => {
      progress = value;
    }}>
    {#each items as item, position (item.key)}
      <li data-reveal style:--d="calc(var(--yir-beat) * {position} * 0.6)">
        <Link href={item.href} color="inherit">
          <div class="rail-poster">
            <CrossOriginImage src={item.posterUrl} alt="" />
            <span class="rail-rank" aria-hidden="true">{position + startRank}</span>
          </div>
          <span data-hover-line class="rail-title">{item.title}</span>
        </Link>
        {@render meta(position)}
      </li>
    {/each}
  </ol>
  <YirRailDots {progress} />
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-yir-poster-rail {
    display: flex;
    flex-direction: column;
    gap: var(--ni-12);
  }

  .rail-list {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: clamp(var(--ni-128), 38%, var(--ni-200));
    gap: var(--ni-24);
    margin: 0;
    padding: var(--ni-24) 0 var(--ni-8);
    list-style: none;
    overflow-x: auto;
    overflow-y: hidden;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;

    @include for-tablet-sm-and-below {
      margin-inline: calc(-1 * var(--yir-scene-gutter));
      padding-inline: var(--yir-scene-gutter);
      scroll-padding-inline: var(--yir-scene-gutter);
    }

    li {
      display: flex;
      flex-direction: column;
      gap: var(--ni-8);
      scroll-snap-align: start;
      min-width: 0;
    }

    :global(a) {
      display: flex;
      flex-direction: column;
      gap: var(--ni-8);
    }

    @include for-desktop {
      grid-auto-flow: row;
      grid-template-columns: repeat(auto-fill, minmax(var(--ni-160), 1fr));
      overflow: visible;
    }
  }

  .rail-poster {
    container-type: inline-size;
    position: relative;
    aspect-ratio: 2 / 3;
    border-radius: var(--border-radius-s);
    background: var(--color-yir-surface-chip);
    transition: transform var(--transition-increment) ease-out;

    :global(img) {
      position: absolute;
      inset: 0;
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: inherit;
    }
  }

  .rail-poster .rail-rank {
    position: absolute;
    inset-inline-start: calc(-1 * var(--ni-8));
    --rail-rank-stroke: var(--ni-8);

    // The box is trimmed to the digits, so the outline's lower edge lands on
    // the poster's bottom edge in every persona font.
    bottom: calc(var(--rail-rank-stroke) / 2);
    font-family: var(--yir-font-display);
    font-size: clamp(var(--ni-56), 28cqi, var(--ni-80));
    line-height: 0.8;
    text-box: trim-both cap alphabetic;
    color: var(--color-yir-rank-fill);
    -webkit-text-stroke: var(--rail-rank-stroke) var(--color-yir-rank-stroke);
    paint-order: stroke fill;
    font-variant-numeric: lining-nums tabular-nums;
    transition:
      scale calc(var(--yir-beat) * 14) var(--yir-ease),
      color calc(var(--yir-beat) * 3) ease;
  }

  .rail-title {
    font-weight: 600;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  @include for-mouse {
    .rail-list li:hover .rail-poster {
      transform: translateY(calc(-1 * var(--ni-6)));
    }
  }

  @media (hover: hover) {
    .rail-list li:hover .rail-poster .rail-rank {
      color: var(--color-yir-accent);
    }
  }
</style>
