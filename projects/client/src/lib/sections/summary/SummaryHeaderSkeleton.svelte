<script lang="ts">
  import SkeletonShimmer from "$lib/components/skeleton/SkeletonShimmer.svelte";
  import SummaryHeaderStripSkeleton from "./SummaryHeaderStripSkeleton.svelte";

  /**
   * The summary header's shape while its data is in flight.
   *
   * It MIRRORS MastheadSummaryHeader rather than sharing it, so it is written
   * as a copy of that file's geometry: the same rows in the same order, the
   * same tokens for every gap, the same strip rules. When the masthead
   * changes, this changes with it - a skeleton that drifts does not dissolve
   * into the header, it rearranges into it, and that jump is what reads as
   * broken.
   *
   * Text bars are sized in `cap` units of the font they stand for, so each
   * bar covers the ink of its line - the same edges the masthead trims its
   * title and deck to.
   */
  const SCORES = ["trakt", "imdb", "tomatoes", "audience"];
</script>

{#snippet bar(width: string)}
  <span class="skeleton-bar" style:--bar-width={width}>
    <SkeletonShimmer />
  </span>
{/snippet}

<div class="trakt-summary-header-skeleton" aria-hidden="true">
  <div class="skeleton-band">
    <SkeletonShimmer radius="0" />
  </div>

  <div class="skeleton-content">
    <div class="skeleton-poster">
      <SkeletonShimmer radius="var(--border-radius-m)" />
    </div>

    <div class="skeleton-kicker">{@render bar("var(--ni-280)")}</div>

    <div class="skeleton-title">
      <SkeletonShimmer radius="var(--border-radius-s)" />
    </div>

    <div class="skeleton-byline">
      {@render bar("var(--ni-300)")}
      <span class="skeleton-byline-mark">
        <SkeletonShimmer radius="var(--border-radius-pill)" />
      </span>
    </div>

    <div class="skeleton-scores">
      {#each SCORES as score (score)}
        <span class="skeleton-score" data-score={score}>
          <SkeletonShimmer />
        </span>
      {/each}
    </div>

    <div class="skeleton-deck">
      {@render bar("100%")}
      {@render bar("94%")}
    </div>

    <!--
      Unguarded, unlike the masthead's: only signed-in directors get the
      masthead, and the session is often still resolving while this shows.
    -->
    <div class="skeleton-actions">
      <span class="skeleton-tray">
        <SkeletonShimmer radius="var(--skeleton-tray-radius)" />
      </span>
    </div>

    <SummaryHeaderStripSkeleton />
  </div>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;
  @use "./components/header-kit/backdropDissolve" as dissolve;

  .trakt-summary-header-skeleton {
    --skeleton-poster-width: clamp(
      var(--ni-132),
      min(19vw, 26vh),
      var(--ni-240)
    );
    --skeleton-poster-height: calc(var(--skeleton-poster-width) * 1.5);
    --skeleton-rhythm: var(--gap-m);
    --skeleton-poster-overhang: var(--ni-32);

    position: relative;
    box-sizing: border-box;
    max-width: var(--list-inner-width);
    margin: calc(var(--skeleton-rhythm) + var(--skeleton-poster-overhang))
      var(--layout-distance-side) var(--skeleton-rhythm);

    border-radius: var(--border-radius-l);
    background: var(--color-background);

    &::before {
      @include dissolve.masthead-stroke;
    }
  }

  /* The band dissolves on the masthead's own curve, not a hard edge. */
  .skeleton-band {
    position: relative;
    height: calc(
      var(--skeleton-poster-height) - var(--skeleton-poster-overhang)
    );

    overflow: hidden;
    border-start-start-radius: var(--border-radius-l);
    border-start-end-radius: var(--border-radius-l);

    @include dissolve.backdrop-dissolve;
  }

  .skeleton-content {
    position: relative;
    z-index: var(--layer-floating);

    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--skeleton-rhythm);

    width: 100%;
    max-width: var(--ni-1280);
    margin-inline: auto;
    box-sizing: border-box;
    --skeleton-side-padding: clamp(var(--gap-m), 8vw, var(--ni-120));
    padding: 0 var(--skeleton-side-padding) var(--ni-28);
    margin-top: calc(-1 * var(--skeleton-poster-height));
  }

  /* Opaque under its shimmer, so the frame behind never shows through. */
  .skeleton-poster {
    position: relative;
    width: var(--skeleton-poster-width);
    height: var(--skeleton-poster-height);
    border-radius: var(--border-radius-m);
    background-color: var(--color-background);
  }

  .skeleton-bar {
    position: relative;
    display: block;
    width: min(100%, var(--bar-width));
    height: max(1cap, var(--ni-8));
  }

  /* Every text row is its line's own box, the bar centred on the ink. */
  .skeleton-kicker {
    display: flex;
    align-items: center;
    width: 100%;
    justify-content: center;
    height: var(--ni-14);
    font-size: var(--font-size-tag);
  }

  /* The title is trimmed to its cap height, so its box is one cap tall. */
  .skeleton-title {
    position: relative;

    font-size: calc(
      clamp(var(--ni-32), 5.2vw, var(--ni-66)) * var(--title-scale, 0.85)
    );
    width: 5em;
    max-width: 100%;
    height: 1cap;
  }

  .skeleton-byline {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--gap-xs);

    width: 100%;
    height: var(--ni-28);
    margin-top: var(--gap-xs);
    font-size: var(--ni-16);
  }

  .skeleton-byline-mark {
    position: relative;
    flex: none;
    width: var(--ni-22);
    height: var(--ni-22);
  }

  /* The masthead's trade: padding for the hover surface, negative margins
     so the row keeps its place. */
  .skeleton-scores {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--ni-14);

    box-sizing: border-box;
    height: var(--ni-40);
    padding: var(--ni-8) var(--ni-12);
    margin: calc(var(--gap-xs) - var(--skeleton-rhythm) - var(--ni-8))
      calc(-1 * var(--ni-12)) calc(-1 * var(--ni-8));
  }

  .skeleton-score {
    position: relative;
    width: var(--ni-52);
    height: var(--ni-18);

    &[data-score="imdb"] {
      width: var(--ni-64);
    }
  }

  /* Two clamped lines. The measure is read at the deck's 20px, the lines at
     the size the text renders. The deck sheds only its leading, so its box
     runs from Roboto's ascent (0.93em) to its descent (0.21em) - the bars
     sit on the ink, the margins make up the rest. */
  .skeleton-deck {
    display: flex;
    flex-direction: column;
    align-items: center;

    width: min(100%, 58ch);
    font-size: var(--ni-20);

    > .skeleton-bar {
      font-size: var(--font-size-text);
      line-height: 1.55;
    }

    > .skeleton-bar:first-child {
      margin-top: calc(0.93em - 1cap);
    }

    > .skeleton-bar + .skeleton-bar {
      margin-top: calc(1lh - 1cap);
      margin-bottom: 0.21em;
    }
  }

  .skeleton-actions {
    --skeleton-tray-radius: var(--border-radius-pill);

    display: flex;
    flex-direction: column;
    align-items: center;
    margin-top: var(--gap-xxs);
    width: 100%;
  }

  .skeleton-tray {
    position: relative;
    width: min(100%, calc(var(--ni-640) + var(--ni-80)));
    height: var(--ni-56);

    /* The pill: bookmark and trailer, watched, menu and the logo. */
    @include for-tablet-lg-and-below {
      height: var(--ni-60);
    }

    /* Gutter to gutter on a phone; on a tablet it hugs what it holds. */
    @include for-tablet-sm-and-below {
      width: 100%;
    }

    @include for-tablet-lg {
      width: calc(var(--ni-340) + var(--ni-16));
    }
  }
</style>
