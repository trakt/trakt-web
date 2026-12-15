<script lang="ts">
  import QuoteIcon from "$lib/components/icons/QuoteIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import * as m from "$lib/features/i18n/messages";
  import type { MediaEntry } from "$lib/requests/models/MediaEntry.ts";
  import type { MediaType } from "$lib/requests/models/MediaType.ts";
  import { findOwnReview } from "$lib/sections/summary/components/comments/_internal/findOwnReview.ts";
  import { useOwnReviews } from "$lib/sections/summary/components/comments/_internal/useOwnReviews.ts";
  import { summaryDrawerNavigation } from "$lib/sections/summary/summaryDrawerNavigation.ts";

  /*
    The last of your answers: a review you wrote. It appears only once there
    is one, and opens it.
  */
  const { target }: { target: { type: MediaType; media: MediaEntry } } =
    $props();

  const { entries } = useOwnReviews();
  const { buildReviewDrawerLink } = summaryDrawerNavigation();

  const review = $derived(
    findOwnReview({
      entries: $entries,
      slug: target.media.slug,
      type: target.type,
    }),
  );
</script>

{#if review}
  <span class="trakt-rate-row-cell">
    <Link
      {...buildReviewDrawerLink(review.id)}
      color="inherit"
      label={m.tag_text_reviewed()}
    >
      <span class="rate-row-review">
        <QuoteIcon />
      </span>
    </Link>
  </span>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  /* A cell like its neighbours': it grows with them and a hairline opens it. */
  .trakt-rate-row-cell {
    position: relative;
    flex: 1 1 auto;
    display: flex;
    align-items: center;
    justify-content: center;

    &::before {
      content: "";
      position: absolute;
      inset-block: calc(50% - var(--ni-12));
      inset-inline-start: 0;
      width: var(--ni-1);
      background: color-mix(in srgb, var(--color-foreground) 12%, transparent);
    }

    :global(.trakt-link) {
      text-decoration: none;
    }
  }

  .rate-row-review {
    display: inline-flex;
    align-items: center;
    justify-content: center;

    width: var(--ni-44);
    height: var(--ni-44);
    /* Traded back, so the press surface costs the row only the glyph's width. */
    margin-inline: calc(-1 * var(--ni-10)) calc(-1 * var(--ni-8));
    border-radius: var(--border-radius-pill);

    color: var(--color-text-primary);
    transition: var(--transition-increment) ease-in-out;
    transition-property: background-color, transform;

    :global(svg) {
      width: var(--ni-24);
      height: var(--ni-24);
    }

    @include for-mouse {
      &:hover {
        background-color: color-mix(
          in srgb,
          var(--color-foreground) 10%,
          transparent
        );
      }
    }

    &:active {
      transform: scale(0.92);
    }
  }
</style>
