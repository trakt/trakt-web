<script lang="ts">
  import type { Snippet } from "svelte";

  const { children }: { children: Snippet } = $props();
</script>

<div class="trakt-watch-with-board">
  {@render children()}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-watch-with-board {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);

    @include for-desktop {
      display: grid;
      grid-template-columns: minmax(0, 8fr) minmax(0, 5fr);
      gap: var(--gap-xl);
      min-height: clamp(35rem, calc(100dvh - var(--ni-240)), 50rem);
    }
  }
</style>
