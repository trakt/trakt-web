<script lang="ts">
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";

  const { direction }: { direction: "sent" | "received" } = $props();
</script>

<div
  class="trakt-thread-item-card-skeleton"
  data-direction={direction}
  aria-hidden="true"
>
  <div class="card-meta">
    <Skeleton width="var(--ni-80)" height="var(--ni-12)" />
  </div>

  <div class="card-surface">
    <div class="card-main">
      <Skeleton
        width="var(--ni-48)"
        height="var(--ni-72)"
        radius="var(--border-radius-s)"
      />

      <div class="card-text">
        <Skeleton width="var(--ni-40)" height="var(--ni-12)" />
        <Skeleton width="var(--ni-120)" height="var(--ni-16)" />
        <Skeleton width="var(--ni-80)" height="var(--ni-12)" />
        <Skeleton width="var(--ni-80)" height="var(--ni-20)" />
      </div>
    </div>

    {#if direction === "sent"}
      <div class="card-footer">
        <Skeleton width="var(--ni-16)" height="var(--ni-16)" radius="50%" />
        <Skeleton width="var(--ni-40)" height="var(--ni-12)" />
      </div>
    {/if}
  </div>
</div>

<style>
  .trakt-thread-item-card-skeleton {
    display: flex;
    flex-direction: column;
    gap: var(--gap-micro);

    width: min(84%, var(--ni-440));

    &[data-direction="received"] {
      align-self: flex-start;
    }

    &[data-direction="sent"] {
      align-self: flex-end;
      align-items: flex-end;
    }

    .card-meta {
      padding-inline: var(--ni-6);
    }

    .card-surface {
      overflow: hidden;
      border-radius: var(--border-radius-l);
      background-color: var(--color-card-background);
      box-shadow: var(--shadow-base);

      .card-main {
        display: flex;
        align-items: center;
        gap: var(--gap-m);

        padding: var(--gap-m);
      }

      .card-text {
        display: flex;
        flex-direction: column;
        gap: var(--gap-xs);
        min-width: 0;
      }

      .card-footer {
        display: flex;
        align-items: center;
        gap: var(--gap-xs);

        padding: var(--gap-xs) var(--gap-m);
      }
    }
  }
</style>
