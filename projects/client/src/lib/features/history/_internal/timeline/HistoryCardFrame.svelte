<script lang="ts">
  const {
    children,
    isLive = false,
  }: ChildrenProps & { isLive?: boolean } = $props();
</script>

<div
  class="history-card-frame"
  class:is-live={isLive}
>
  {@render children()}
</div>

<style>
  .history-card-frame {
    --width-landscape-card: 100cqw;
    --height-landscape-card-cover: calc(100cqw / 1.786);
    --height-landscape-card: calc(
      var(--height-landscape-card-cover) + var(--height-card-footer)
    );
    --height-landscape-card-sm: calc(
      var(--height-landscape-card-cover) + var(--height-card-footer-sm)
    );

    position: relative;
    container-type: inline-size;

    min-width: 0;

    :global(.trakt-card-footer-information .trakt-card-title) {
      font-size: var(--ni-16);
      font-weight: 700;
    }

    :global(.trakt-card-footer-information .trakt-card-subtitle) {
      font-size: var(--font-size-text);
      color: var(--color-text-secondary);
    }

    &.is-live {
      --color-override-card-outline: color-mix(
        in srgb,
        var(--color-watching-live) 60%,
        transparent
      );
    }
  }
</style>
