<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import YirRailDots from "./YirRailDots.svelte";
  import YirRankBadge from "./YirRankBadge.svelte";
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
    }}
  >
    {#each items as item, position (item.key)}
      <li data-reveal style:--d="calc(var(--yir-beat) * {position} * 0.6)">
        <Link href={item.href} color="inherit">
          <div class="rail-poster">
            <CrossOriginImage src={item.posterUrl} alt="" />
            <YirRankBadge rank={position + startRank} />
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
  @use "./yirSnapRail" as *;

  .trakt-yir-poster-rail {
    display: flex;
    flex-direction: column;
    gap: var(--ni-12);
  }

  .rail-list {
    @include yir-snap-rail($padding: var(--ni-24) 0 var(--ni-8));

    li {
      display: flex;
      flex-direction: column;
      gap: var(--ni-8);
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
</style>
