<script lang="ts">
  const { rank }: { rank: number } = $props();
</script>

<span class="trakt-yir-rank-badge" aria-hidden="true">{rank}</span>

<style lang="scss">
  .trakt-yir-rank-badge {
    position: absolute;
    inset-inline-start: calc(-1 * var(--ni-8));
    bottom: calc(-1 * var(--ni-4));
    min-inline-size: 2em;
    padding: 0.32em 0.6em;
    border-radius: var(--border-radius-xxl);
    background: var(--color-yir-badge-background);
    color: var(--color-yir-badge-foreground);
    font-family: var(--yir-font-display);
    font-size: clamp(var(--ni-16), 15cqi, var(--ni-24));
    line-height: 1;
    text-align: center;
    font-variant-numeric: lining-nums tabular-nums;
  }

  :global(.trakt-link) .trakt-yir-rank-badge {
    color: var(--color-yir-badge-foreground);
  }
</style>
