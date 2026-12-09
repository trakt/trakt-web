<script lang="ts">
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag";
  import { useFeatureFlag } from "$lib/features/feature-flag/useFeatureFlag";
  import * as m from "$lib/features/i18n/messages";
  import type { Snippet } from "svelte";

  const {
    year,
    count,
    children,
  }: { year?: number; count?: number; children: Snippet } = $props();

  const { isEnabled } = useFeatureFlag();
  const isSeeAll3 = isEnabled(FeatureFlag.SeeAll3);

  const countLabel = $derived(
    count == null
      ? undefined
      : (count === 1
        ? m.text_favorites_year_count_one
        : m.text_favorites_year_count_other)({
          count,
        }),
  );
</script>

<div class="trakt-favorites-year-group">
  {#if year && $isSeeAll3}
    <span class="year-group-section-label">
      <span class="section-label-year">{year}</span>
      {#if countLabel}
        <span class="section-label-count">{countLabel}</span>
      {/if}
    </span>
  {:else if year}
    <span class="year-group-label tag secondary">{year}</span>
  {/if}
  {@render children()}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-favorites-year-group {
    position: relative;

    padding-block-start: var(--height-year-label);

    .year-group-section-label {
      position: absolute;
      inset-block-start: 0;
      inset-inline: 0;

      display: flex;
      align-items: baseline;
      justify-content: flex-start;
      gap: var(--gap-xs);

      text-align: start;
      white-space: nowrap;
      overflow: hidden;
    }

    .section-label-year,
    .section-label-count {
      @include label;
    }

    .section-label-year {
      color: var(--color-text-primary);
    }

    .section-label-count {
      color: var(--color-text-secondary);
      text-transform: none;
      font-variant-numeric: tabular-nums;
    }

    .year-group-label {
      position: absolute;
      inset-block-start: 0;
      inset-inline: 0;

      display: flex;
      align-items: center;
      gap: var(--gap-xs);

      line-height: 1;

      &::after {
        content: "";
        flex: 1;

        height: var(--border-thickness-xxs);
        background: linear-gradient(
          to right,
          var(--color-text-secondary),
          transparent
        );
        transform: scaleX(var(--rtl-sign));
      }
    }
  }
</style>
