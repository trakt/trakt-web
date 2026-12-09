<script lang="ts">
  import KpiTile from "../kpi/KpiTile.svelte";
  import StatsBentoTile from "../kpi/StatsBentoTile.svelte";
  import Link from "../link/Link.svelte";
  import Skeleton from "../skeleton/Skeleton.svelte";

  type RatingItemProps = {
    rating?: string | number | Nil;
    caption?: string;
    url?: string | Nil;
    isLoading?: boolean;
    variant?: "row" | "tile";
  } & ChildrenProps;

  const {
    children,
    rating,
    caption,
    url,
    isLoading = false,
    variant = "row",
  }: RatingItemProps = $props();

  const hasValidRating = $derived(rating !== undefined);
  const isTile = $derived(variant === "tile");
  const ratingLink = $derived(hasValidRating && isTile ? url : undefined);
  // A held line keeps the tile from growing once the votes land.
  const tileCaption = $derived(
    hasValidRating && !isLoading && caption ? caption : "\u00a0",
  );
</script>

{#snippet logo()}
  <span class="rating-logo">{@render children()}</span>
{/snippet}

<!-- The stats drawers' figure tile: the source's logo, its score, its votes. -->
{#snippet tile()}
  <div class="rating-tile" class:has-valid-rating={hasValidRating}>
    <StatsBentoTile>
      <KpiTile label={tileCaption} variant="figure" icon={logo}>
        {#if isLoading}
          <Skeleton width="var(--ni-48)" height="1lh" />
        {:else}
          <span>{rating}</span>
        {/if}
      </KpiTile>
    </StatsBentoTile>
  </div>
{/snippet}

{#snippet row()}
  <div class="rating-item" class:has-valid-rating={hasValidRating}>
    {@render children()}
    <div class="rating-info">
      <div class="rating-value">
        {#if isLoading}
          <span class="rating-skeleton" aria-hidden="true"></span>
        {:else if hasValidRating}
          <p class="bold">{rating}</p>
        {:else}
          <p class="bold">-</p>
        {/if}
      </div>
    </div>
  </div>
{/snippet}

<!-- A source with no score has no figure to show, so its tile steps out. -->
{#if !isTile || isLoading || hasValidRating}
  <rating data-variant={variant}>
    {#if !isTile}
      {@render row()}
    {:else if ratingLink}
      <Link href={ratingLink} target="_blank">
        {@render tile()}
      </Link>
    {:else}
      {@render tile()}
    {/if}
  </rating>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  rating[data-variant="tile"] {
    display: block;
    height: 100%;

    :global(.trakt-link) {
      display: block;
      height: 100%;
      text-decoration: none;

      @include for-mouse {
        &:hover {
          --bento-tile-background: color-mix(
            in srgb,
            var(--color-foreground) 10%,
            transparent
          );
        }
      }
    }

    /* Link pins its paragraphs' colour, so the caption takes its own back. */
    :global(.kpi-label) {
      color: var(--color-text-secondary);
    }
  }

  .rating-tile {
    --kpi-icon-width: auto;
    --kpi-icon-height: var(--ni-20);

    height: 100%;

    :global(.trakt-stats-bento-tile) {
      height: 100%;
    }

  }

  .rating-logo {
    display: flex;

    :global(svg) {
      filter: grayscale(1);
      transition: filter calc(var(--transition-increment) * 2) ease-in-out;
    }

    .has-valid-rating & :global(svg) {
      filter: grayscale(0);
    }
  }

  .rating-item {
    display: flex;

    align-items: center;
    gap: var(--gap-xxs);

    p {
      transition: font-size calc(var(--transition-increment) * 2) ease-in-out;
    }

    :global(svg) {
      height: var(--font-size-text);
      width: auto;

      transition: calc(var(--transition-increment) * 2) ease-in-out;

      transition-property: width, height, transform, filter;
      filter: grayscale(1);
    }

    &.has-valid-rating {
      :global(svg) {
        filter: grayscale(0);
      }
    }
  }

  .rating-info {
    display: flex;
    align-items: start;
    gap: var(--gap-xxs);

    p {
      line-height: 90%;
    }

    // The value slot reserves a fixed width so the skeleton and the loaded
    // content occupy the same space: content swaps in place, no slide, no
    // jump. tabular-nums keeps digit changes (e.g. re-rating) from shifting.
    .rating-value {
      display: flex;
      align-items: center;

      min-height: var(--font-size-text);
      min-width: 3ch;

      font-variant-numeric: tabular-nums;
    }

    .rating-skeleton {
      display: block;

      width: 3ch;
      height: var(--font-size-text);

      border-radius: var(--border-radius-s);
      background-color: color-mix(
        in srgb,
        var(--color-foreground) 20%,
        transparent
      );

      animation: pulse calc(var(--transition-increment) * 6) ease-in-out
        infinite alternate;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .rating-info .rating-skeleton {
      animation: none;
    }
  }
</style>
