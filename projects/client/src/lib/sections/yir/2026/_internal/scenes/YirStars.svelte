<script lang="ts">
  import * as m from "$lib/features/i18n/messages";

  const { rating }: { rating: number } = $props();
</script>

<span
  class="trakt-yir-stars"
  style:--fill="{rating * 10}%"
  role="img"
  aria-label={m.yir_2026_top_rated_rating({ rating })}
>
  <span aria-hidden="true">★★★★★</span>
  <span class="yir-stars-fill" aria-hidden="true">
    <span class="yir-stars-fill-content">★★★★★</span>
  </span>
</span>

<style>
  .trakt-yir-stars {
    position: relative;
    display: inline-block;
    width: max-content;
    letter-spacing: 0.08em;
    color: var(--color-yir-separator);
    white-space: nowrap;
  }

  .yir-stars-fill {
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;
    width: var(--fill);
    overflow: hidden;
    color: var(--color-yir-accent);
    translate: calc(var(--rtl-sign) * -100%) 0;
  }

  .yir-stars-fill-content {
    display: block;
    translate: calc(var(--rtl-sign) * 100%) 0;
  }

  .yir-stars-fill,
  .yir-stars-fill-content {
    transition: translate calc(var(--yir-beat) * 11) var(--yir-ease);
    transition-delay: calc(var(--d, 0ms) + var(--yir-beat) * 4);
  }

  :global(.is-in) .yir-stars-fill,
  :global(.is-in) .yir-stars-fill-content {
    translate: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .yir-stars-fill,
    .yir-stars-fill-content {
      translate: none;
      transition: none;
    }
  }
</style>
