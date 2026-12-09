<script lang="ts">
  import ListLabel from "$lib/components/lists/ListLabel.svelte";
  import * as m from "$lib/features/i18n/messages";

  const { label, count }: { label: string; count: number } = $props();

  const countLabel = $derived(
    (count === 1
      ? m.text_favorites_year_count_one
      : m.text_favorites_year_count_other)({ count }),
  );
</script>

<span class="trakt-favorites-group-label">
  <ListLabel title={label} />
  <span class="group-label-count">{countLabel}</span>
</span>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-favorites-group-label {
    display: flex;
    align-items: baseline;
    justify-content: flex-start;
    gap: var(--gap-xs);

    padding-block: var(--gap-xs);

    text-align: start;
  }

  .group-label-count {
    color: var(--color-text-secondary);
    font-size: var(--font-size-text-small);
    font-weight: 400;
    line-height: var(--ni-16);
    letter-spacing: normal;
    text-transform: none;
    font-variant-numeric: tabular-nums;
  }
</style>
