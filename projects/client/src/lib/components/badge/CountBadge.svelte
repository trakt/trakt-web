<script lang="ts">
  const { count, label }: { count: number; label?: string } = $props();
</script>

<trakt-count-badge class="trakt-count-badge">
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

    .count-badge-label {
      @include visually-hidden;
    }
  }
</style>
