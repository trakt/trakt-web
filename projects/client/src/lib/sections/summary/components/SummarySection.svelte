<script lang="ts">
  import type { Snippet } from "svelte";

  type SummarySectionProps = {
    /** The card the section's rail is made of, sized for phone and tablet. */
    card?: "landscape" | "person" | "poster";
    /** Keeps the full "view all" text where the header would otherwise shorten it. */
    hasFullViewAll?: boolean;
    children: Snippet;
  };

  const { card, hasFullViewAll = false, children }: SummarySectionProps = $props();
</script>

<div class="trakt-summary-section" data-card={card}
  data-full-view-all={hasFullViewAll || undefined}
>
  {@render children()}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  $landscape-ratio: 1.786;
  $person-ratio: calc(176 / 120);

  @mixin landscape-card($width) {
    --width-landscape-card: calc(var(--ni-1) * #{$width});
    --height-landscape-card-cover: calc(
      var(--width-landscape-card) / #{$landscape-ratio}
    );
    --height-landscape-card: calc(
      var(--height-landscape-card-cover) + var(--height-card-footer)
    );
    --height-landscape-card-sm: calc(
      var(--height-landscape-card-cover) + var(--height-card-footer-sm)
    );
    --height-landscape-list: calc(
      var(--height-landscape-card) + var(--layout-scrollbar-width)
    );
  }

  @mixin person-card($width) {
    --width-person-card: calc(var(--ni-1) * #{$width});
    --height-person-card-cover: calc(
      var(--width-person-card) * #{$person-ratio}
    );
    --height-person-card: calc(
      var(--height-person-card-cover) + var(--height-card-footer)
    );
    --height-person-list: calc(
      var(--height-person-card) + var(--layout-scrollbar-width)
    );
  }

  @mixin poster-card($width) {
    --width-portrait-card: calc(var(--ni-1) * #{$width});
    --height-portrait-card-cover: calc(var(--width-portrait-card) * 1.5);
    --height-portrait-card: calc(
      var(--height-portrait-card-cover) + var(--height-card-footer)
    );
    --height-portrait-card-sm: calc(
      var(--height-portrait-card-cover) + var(--height-card-footer-sm)
    );
    --height-poster-list: calc(
      var(--height-portrait-card) + var(--layout-scrollbar-width)
    );
    --height-poster-list-sm: calc(
      var(--height-portrait-card-sm) + var(--layout-scrollbar-width)
    );
  }

  /* Only the summary page's own sections: shared lists keep their defaults. */
  .trakt-summary-section {
    display: contents;

    @include for-tablet-sm-and-below {
      /* A header with pills keeps to one line: only the caret stays. */
      &:not([data-full-view-all]) {
        --filtered-view-all-text-display: none;
        --filtered-view-all-min-width: var(--ni-44);
      }

      &[data-card="landscape"] {
        @include landscape-card(220);
      }

      &[data-card="person"] {
        @include person-card(104);
      }

      &[data-card="poster"] {
        @include poster-card(112);
      }
    }

    @include for-tablet-lg {
      &[data-card="landscape"] {
        @include landscape-card(236);
      }

      &[data-card="person"] {
        @include person-card(118);
      }

      &[data-card="poster"] {
        @include poster-card(124);
      }
    }

    @include for-tablet-lg-and-below {
      --up-next-ring-color: var(--shade-10);
      --up-next-ring-offset: calc(-1 * var(--border-thickness-xs));
    }
  }
</style>
