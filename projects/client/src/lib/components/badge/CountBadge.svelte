<script lang="ts">
  type CountBadgeProps = {
    count: number;
    label?: string;
    variant?: "default" | "neutral";
  };

  const { count, label, variant = "default" }: CountBadgeProps = $props();
</script>

<trakt-count-badge class="trakt-count-badge" data-variant={variant}>
  {#if label}
    <span class="count-badge-label">{label}</span>
  {/if}
  {count}
</trakt-count-badge>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-count-badge {
    display: flex;
    align-items: center;
    justify-content: center;

    min-width: var(--ni-16);
    height: var(--ni-16);
    padding: 0 var(--ni-4);
    box-sizing: border-box;

    border-radius: var(--border-radius-l);
    background-color: var(--purple-500);
    color: var(--shade-10);

    font-size: var(--font-size-tag);
    font-weight: 600;
    line-height: 1;

    &[data-variant="neutral"] {
      background-color: var(--color-background-indicator-tag);
      color: var(--color-background);
    }

    .count-badge-label {
      @include visually-hidden;
    }
  }
</style>
