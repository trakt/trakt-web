<script lang="ts">
  const { label }: { label: string } = $props();
</script>

<span class="trakt-history-week-summary">{label}</span>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-history-week-summary {
    @include label;

    flex-shrink: 0;
    text-transform: none;
    color: var(--color-text-secondary);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
</style>
