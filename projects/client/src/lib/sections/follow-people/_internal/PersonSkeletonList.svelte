<script lang="ts">
  const { variant = "card" }: { variant?: "card" | "face" } = $props();

  const PLACEHOLDERS = [...Array(12).keys()];
</script>

<div class="trakt-skeleton-list" data-variant={variant} aria-hidden="true">
  {#each PLACEHOLDERS as placeholder (placeholder)}
    <div class="person-skeleton">
      <div class="person-skeleton-photo"></div>
      <div class="person-skeleton-line"></div>
      <div class="person-skeleton-line is-short"></div>
    </div>
  {/each}
</div>

<style lang="scss">
  .trakt-skeleton-list {
    overflow: hidden;
    padding-inline-start: var(--layout-distance-side);

    --skeleton-width: var(--width-person-card);
    --skeleton-photo-height: var(--height-person-card-cover);
    --skeleton-photo-radius: var(--border-radius-m);

    &[data-variant="face"] {
      --skeleton-width: var(--width-followed-person);
      --skeleton-photo-height: var(--ni-64);
      --skeleton-photo-radius: 50%;
    }
  }

  .person-skeleton {
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    gap: var(--ni-8);
    width: var(--skeleton-width);

    > div {
      background: color-mix(in srgb, var(--color-text-primary) 8%, transparent);
      border-radius: var(--border-radius-xs);
      animation: person-skeleton-pulse 1.4s ease-in-out infinite alternate;
    }
  }

  .person-skeleton-photo {
    height: var(--skeleton-photo-height);

    .person-skeleton & {
      border-radius: var(--skeleton-photo-radius);
    }
  }

  [data-variant="face"] {
    .person-skeleton {
      align-items: center;
    }

    .person-skeleton-photo {
      width: var(--ni-64);
      margin-top: var(--ni-6);
    }
  }

  .person-skeleton-line {
    width: 85%;
    height: var(--ni-12);

    &.is-short {
      width: 55%;
      height: var(--ni-10);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .person-skeleton > div {
      animation: none;
    }
  }

  @keyframes person-skeleton-pulse {
    to {
      opacity: 0.55;
    }
  }
</style>
