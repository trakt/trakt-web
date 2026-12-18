<script lang="ts">
  const { rank, size = "small" }: { rank: number; size?: "small" | "large" } =
    $props();
</script>

<span class="trakt-yir-rank-badge" data-size={size} aria-hidden="true">
  {rank}
</span>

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

    &[data-size="large"] {
      inset-inline-start: calc(-1 * var(--ni-12));
      bottom: calc(-1 * var(--ni-12));
      font-size: var(--ni-32);
    }
  }

  :global(.trakt-link) .trakt-yir-rank-badge {
    color: var(--color-yir-badge-foreground);
  }
</style>
