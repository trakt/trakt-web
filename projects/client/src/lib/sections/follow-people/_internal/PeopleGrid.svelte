<script lang="ts">
  const { children }: ChildrenProps = $props();
</script>

<div class="trakt-people-grid">
  {@render children()}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-people-grid {
    :global(.trakt-list-items) {
      justify-content: start;
    }

    @include for-mobile {
      --width-override-card: calc(
        (100dvw - 2 * var(--layout-distance-side) - 2 * var(--gap-xs)) / 3
      );
      --height-override-card-cover: calc(
        var(--width-override-card) * 176 / 120
      );
      --height-override-card: calc(
        var(--height-override-card-cover) + var(--height-card-footer)
      );

      :global(.trakt-list-items) {
        grid-template-columns: repeat(3, var(--width-item));
        grid-column-gap: var(--gap-xs);
      }
    }
  }
</style>
