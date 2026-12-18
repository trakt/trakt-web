<div class="trakt-yir-lead-rank" aria-hidden="true">1</div>

<style lang="scss">
  .trakt-yir-lead-rank {
    position: absolute;
    inset-inline-start: var(--ni-16);
    top: 0;
    z-index: var(--layer-raised);
    font-family: var(--yir-font-display);
    font-size: var(--yir-lead-rank-size);
    font-variant-numeric: tabular-nums;
    line-height: 0.8;
    color: var(--color-yir-accent);
    transform: translateY(-40%);
    text-shadow: 0 var(--ni-8) var(--ni-32)
      color-mix(in srgb, var(--color-yir-background) 60%, transparent);
    pointer-events: none;
    transition:
      opacity calc(var(--yir-beat) * 9) ease calc(var(--yir-beat) * 5),
      translate calc(var(--yir-beat) * 9) var(--yir-ease)
        calc(var(--yir-beat) * 5),
      scale calc(var(--yir-beat) * 9) var(--yir-ease) calc(var(--yir-beat) * 5);
  }

  :global(.trakt-yir-scene:not(.is-in)) .trakt-yir-lead-rank {
    opacity: 0;
    translate: -0.2em 0;
    scale: 0.85;
  }

  @media (prefers-reduced-motion: reduce) {
    .trakt-yir-lead-rank,
    :global(.trakt-yir-scene:not(.is-in)) .trakt-yir-lead-rank {
      opacity: 1;
      translate: none;
      scale: none;
      transition: none;
    }
  }
</style>
