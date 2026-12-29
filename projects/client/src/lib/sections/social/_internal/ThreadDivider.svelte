<script lang="ts">
  const { text, isNew = false }: { text: string; isNew?: boolean } = $props();
</script>

<h3 class="trakt-thread-divider small" class:is-new={isNew}>
  <span>{text}</span>
</h3>

<style>
  .trakt-thread-divider {
    align-self: center;
    color: var(--color-text-secondary);

    span {
      font-size: inherit;
      color: inherit;
    }

    &.is-new {
      display: flex;
      align-items: center;
      align-self: stretch;
      gap: var(--gap-s);

      color: var(--color-text-emphasis);

      &::before,
      &::after {
        content: "";
        flex: 1;
        height: var(--border-thickness-xxs);
        background-color: color-mix(
          in srgb,
          var(--color-text-emphasis) 45%,
          transparent
        );
      }
    }
  }
</style>
