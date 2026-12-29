<script lang="ts">
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";

  const { direction }: { direction: "sent" | "received" } = $props();
</script>

<div
  class="trakt-thread-item-card-skeleton"
  data-direction={direction}
  aria-hidden="true"
>
  <Skeleton
    width="var(--ni-88)"
    height="calc(var(--ni-88) * 1.5)"
    radius="var(--border-radius-s)"
  />

  <div class="card-text">
    <Skeleton width="60%" height="var(--ni-18)" />
    <Skeleton width="35%" height="var(--ni-12)" />
    <Skeleton width="45%" height="var(--ni-14)" />
  </div>
</div>

<style>
  .trakt-thread-item-card-skeleton {
    display: flex;
    gap: var(--ni-14);

    width: min(88%, 27rem);
    padding: var(--ni-12);
    box-sizing: border-box;

    border-radius: var(--border-radius-l);
    background-color: var(--color-card-background);
    box-shadow: var(--shadow-base);

    &[data-direction="received"] {
      align-self: flex-start;
    }

    &[data-direction="sent"] {
      align-self: flex-end;
      background-color: color-mix(
        in srgb,
        var(--purple-500) 14%,
        var(--color-card-background)
      );
    }

    .card-text {
      display: flex;
      flex-direction: column;
      gap: var(--gap-xs);
      flex: 1;
      min-width: 0;
      padding-block-start: var(--ni-4);
    }
  }
</style>
