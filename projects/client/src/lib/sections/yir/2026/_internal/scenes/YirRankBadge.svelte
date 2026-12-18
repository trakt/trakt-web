<script lang="ts">
  const { rank }: { rank: number } = $props();
</script>

<span class="trakt-yir-rank-badge" aria-hidden="true">{rank}</span>

<style lang="scss">
  .trakt-yir-rank-badge {
    position: absolute;
    inset-inline-start: var(--ni-6);
    bottom: var(--ni-6);
    box-sizing: border-box;
    inline-size: calc(2ch + 1em);
    padding-block: 0.5em;
    border-radius: var(--border-radius-xxl);
    background: var(--color-yir-badge-background);
    box-shadow: 0 var(--ni-2) var(--ni-8)
      color-mix(in srgb, var(--color-shadow) 50%, transparent);
    color: var(--color-yir-badge-foreground);
    font-family: var(--yir-font-display);
    font-size: clamp(var(--ni-12), 10cqi, var(--ni-16));
    line-height: 1;
    text-box: trim-both cap alphabetic;
    text-align: center;
    font-variant-numeric: lining-nums tabular-nums;
  }

  :global(.trakt-link) .trakt-yir-rank-badge {
    color: var(--color-yir-badge-foreground);
  }
</style>
