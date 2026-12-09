<script lang="ts">
  import SkeletonShimmer from "$lib/components/skeleton/SkeletonShimmer.svelte";
  import type { ExtendedMediaType } from "$lib/requests/models/ExtendedMediaType.ts";
  import SummarySection from "./components/SummarySection.svelte";
  import SummaryHeaderSkeleton from "./SummaryHeaderSkeleton.svelte";

  /**
   * The summary page's shape while its data is in flight: the header's
   * silhouette, then the first couple of rails.
   *
   * The routes used to hold this space with an empty `100dvh` div, which kept
   * the scrollbar honest and nothing else - a title you had not opened before
   * was a blank screen for as long as the request took, and then the whole
   * page arrived at once.
   *
   * Two rails, not the page's full dozen: the fold is what the eye is waiting
   * on, and a skeleton that keeps going past it promises sections that may not
   * exist for this title. Everything below resolves under its own list's
   * loading state, which is why this stops where it does.
   *
   * The rails follow the page they stand in for: a show opens on its episodes
   * (stills) and then its cast, a movie on its cast and then its comments, an
   * episode on its cast and then the season's episodes, so each card fades
   * into one of its own shape.
   *
   * The cards are drawn here rather than with `SkeletonList`, which cannot
   * stand on its own: it carries no layout and its cards take their size from
   * the SectionList whose empty slot it was written for. Out here it rendered
   * nothing. Everything is the same shimmer as the header above it, so the
   * page has ONE loading texture rather than two.
   */

  type RailCard = "landscape" | "person" | "comment";

  const RAILS: Record<ExtendedMediaType, ReadonlyArray<RailCard>> = {
    show: ["landscape", "person"],
    movie: ["person", "comment"],
    episode: ["person", "landscape"],
  };
  const CARDS_PER_RAIL = 16;

  const { type }: { type: ExtendedMediaType } = $props();

  const sectionCard = (card: RailCard) =>
    card === "comment" ? undefined : card;
</script>

<div class="trakt-summary-page-skeleton" aria-hidden="true">
  <SummaryHeaderSkeleton />

  {#each RAILS[type] as card (card)}
    <SummarySection card={sectionCard(card)}>
      <section class="skeleton-rail">
        <span class="skeleton-rail-title"><SkeletonShimmer /></span>

        <div class="skeleton-rail-cards">
          {#each Array(CARDS_PER_RAIL) as _, index (`${card}-${index}`)}
            <div class="skeleton-card" data-card={card}>
              <span class="skeleton-cover">
                <SkeletonShimmer radius="var(--border-radius-m)" />
              </span>

              {#if card !== "comment"}
                <span class="skeleton-line" style:--line-width="72%">
                  <SkeletonShimmer />
                </span>
                <span class="skeleton-line" style:--line-width="40%">
                  <SkeletonShimmer />
                </span>
              {/if}
            </div>
          {/each}
        </div>
      </section>
    </SummarySection>
  {/each}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-summary-page-skeleton {
    display: flex;
    flex-direction: column;
    gap: var(--gap-l);
  }

  .skeleton-rail {
    display: flex;
    flex-direction: column;
    gap: var(--list-header-gap);
  }

  /*
    Clipped rather than scrollable: it is a placeholder, not a rail you can
    use, and a scrollbar on it would invite a drag that does nothing.

    It ends where the real rail does (SectionList's end clip): at the frame's
    edge on desktop, half a gap past it on a large tablet, and at the screen
    edge on touch, where the real rail scrolls under the finger.
  */
  .skeleton-rail-cards {
    --skeleton-rail-end: var(--layout-distance-side);

    display: flex;
    gap: var(--list-gap);
    overflow: hidden;

    padding-inline-start: var(--layout-distance-side);
    margin-inline-end: var(--skeleton-rail-end);

    @include for-tablet-lg {
      --skeleton-rail-end: calc(
        var(--layout-distance-side) - var(--list-gap) * 0.5
      );
    }

    @include for-tablet-sm-and-below {
      --skeleton-rail-end: var(--ni-0);
    }

    @include for-touch {
      --skeleton-rail-end: var(--ni-0);
    }
  }

  /* The whole card, footer included, so the rail below lands where it will. */
  .skeleton-card {
    flex: none;
    display: flex;
    flex-direction: column;
    gap: var(--ni-6);

    &[data-card="landscape"] {
      --skeleton-cover-height: var(--height-landscape-card-cover);

      width: var(--width-landscape-card);
      height: var(--height-landscape-card);
    }

    &[data-card="person"] {
      --skeleton-cover-height: var(--height-person-card-cover);

      width: var(--width-person-card);
      height: var(--height-person-card);
    }

    &[data-card="comment"] {
      --skeleton-cover-height: 100%;

      width: var(--width-comment-card);
      height: var(--height-comment-card);
    }
  }

  .skeleton-cover {
    position: relative;
    flex: none;
    height: var(--skeleton-cover-height);
    margin-block-end: var(--ni-4);
  }

  /* The footer's title and subline. */
  .skeleton-line {
    position: relative;
    display: block;
    width: var(--line-width);
    height: var(--ni-8);
  }

  /* Stands in for the section's caps label, centred in its 40px header row. */
  .skeleton-rail-title {
    position: relative;
    display: block;

    width: var(--ni-104);
    height: var(--ni-12);

    margin-block: var(--ni-14);
    margin-inline-start: var(--layout-distance-side);
  }
</style>
