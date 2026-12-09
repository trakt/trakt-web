<script lang="ts">
  import { TestId } from "$e2e/models/TestId";
  import { toTitleSizeBucket } from "./toTitleSizeBucket.ts";

  const COMPACT_SHORT_MAX_LENGTH = 20;

  /*
    Length-responsive title. The size step comes from how many characters have
    to fit, not from the viewport - see toTitleSizeBucket. Each direction maps
    the bucket to its own step via `--title-size-*`, so the 83-character
    worst-case title wraps inside its measure instead of blowing out the
    vertical rhythm.
  */
  const { title, compact = false }: { title: string; compact?: boolean } =
    $props();

  const bucket = $derived(toTitleSizeBucket(title));

  /*
    `compact` is the phone/tablet treatment: the whole title, one of two
    sizes picked by its length, clamped at four lines.
  */
  const fit = $derived(
    title.trim().length <= COMPACT_SHORT_MAX_LENGTH ? "short" : "long",
  );
</script>

<h1
  class="trakt-summary-header-title"
  data-size={bucket}
  data-compact={compact || undefined}
  data-fit={compact ? fit : undefined}
  data-testid={TestId.SummaryMediaTitle}
>
  <span class="title-main">{title}</span>
</h1>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-summary-header-title {
    /*
      One dial for the whole ramp. The buckets below fix the PROPORTIONS
      between title lengths; this scales every step at once - including the
      `--title-size-*` a direction overrides - so the ramp can never invert
      (a 28-character title rendering larger than a 29-character one). At full
      size the short titles that land in `large` read as chunky.

      Left as a fallback rather than a declaration so a host can still dial it,
      the way `--title-size-*` and `--title-measure` work below.
    */
    font-size: calc(var(--title-size) * var(--title-scale, 0.85));
    font-weight: 700;
    letter-spacing: -0.03em;
    color: var(--color-text-primary);

    /*
      Caps the measure so a long title wraps to 2-3 lines rather than one very
      wide line. `balance` evens those lines out.
    */
    text-wrap: balance;
    max-width: var(--title-measure, 22ch);

    /*
      Two independent axes, and they must not be confused:

      - WHICH bucket applies comes from the title's length (see toTitleSizeBucket).
      - How large that bucket renders comes from the viewport, via clamp.

      The length buckets alone were not enough: a short title still took its full
      64px on a phone. And a viewport clamp alone cannot express the length axis at
      all. Each bucket therefore carries its own fluid range, so a long title stays
      the smallest option at every width rather than only at the design width.
    */
    &[data-size="large"] {
      --title-size: var(
        --title-size-large,
        clamp(var(--ni-32), 5vw, var(--ni-64))
      );

      line-height: 1.02;
    }

    &[data-size="medium"] {
      --title-size: var(
        --title-size-medium,
        clamp(var(--ni-28), 4.2vw, var(--ni-52))
      );

      line-height: 1.03;
    }

    &[data-size="small"] {
      --title-size: var(
        --title-size-small,
        clamp(var(--ni-24), 3.6vw, var(--ni-44))
      );

      line-height: 1.04;
    }
  }

  /* A bare `span` is 14px by element selector; it must stay the title's. */
  .title-main {
    font: inherit;
    color: inherit;
  }

  /*
    Phone and tablet. Shrink to fit: the title's length picks the step, and
    it clamps at four lines. Above tablet nothing here applies.
  */
  .trakt-summary-header-title[data-compact] {
    @include for-tablet-lg-and-below {
      --title-scale: 1;

      max-width: none;
      font-weight: 800;
      letter-spacing: -0.03em;
      text-wrap: balance;

      .title-main {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 4;
        line-clamp: 4;
        overflow: hidden;

        /* The clip would shave descenders off the last line. */
        padding-bottom: 0.12em;
        margin-bottom: -0.12em;
      }
    }

    @include for-tablet-sm-and-below {
      &[data-fit="short"] {
        font-size: var(--ni-36);
        line-height: calc(40 / 36);
      }

      &[data-fit="long"] {
        font-size: var(--ni-24);
        line-height: calc(29 / 24);
      }
    }

    @include for-tablet-lg {
      &[data-fit="short"] {
        font-size: var(--ni-48);
        line-height: calc(54 / 48);
      }

      &[data-fit="long"] {
        font-size: var(--ni-40);
        line-height: calc(46 / 40);
      }
    }
  }
</style>
