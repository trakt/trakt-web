<script lang="ts">
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import WatchWithBoard from "./WatchWithBoard.svelte";

  const ROW_COUNT = 5;
</script>

<div class="trakt-watch-with-results-skeleton" aria-hidden="true">
  <WatchWithBoard>
    <div class="skeleton-hero">
      <div class="skeleton-cover">
        <Skeleton width="100%" height="100%" radius="var(--border-radius-xl)" />
      </div>
      <Skeleton
        width="var(--ni-132)"
        height="calc(var(--ni-132) * 1.5)"
        radius="var(--border-radius-m)"
      />
      <div class="skeleton-text">
        <Skeleton width="50%" height="var(--ni-12)" />
        <Skeleton width="80%" height="var(--ni-24)" />
        <Skeleton width="90%" height="var(--ni-12)" />
        <Skeleton width="40%" height="var(--ni-12)" />
      </div>
    </div>
    <div class="skeleton-rows">
      {#each { length: ROW_COUNT }, index (index)}
        <div class="skeleton-row">
          <span></span>
          <div class="skeleton-poster">
            <Skeleton
              width="100%"
              height="100%"
              radius="var(--border-radius-s)"
            />
          </div>
          <div class="skeleton-text">
            <Skeleton width="60%" height="var(--ni-16)" />
            <Skeleton width="30%" height="var(--ni-12)" />
            <Skeleton width="75%" height="var(--ni-12)" />
          </div>
        </div>
      {/each}
    </div>
  </WatchWithBoard>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-watch-with-results-skeleton {
    .skeleton-hero {
      display: grid;
      grid-template-columns: var(--ni-132) minmax(0, 1fr);
      align-items: start;
      gap: var(--gap-m);
    }

    .skeleton-row {
      display: grid;
      grid-template-columns: var(--ni-20) var(--ni-52) minmax(0, 1fr);
      align-items: center;
      gap: var(--gap-s);

      padding-block: var(--ni-10);
      border-block-start: var(--border-thickness-xxs) solid var(--color-border);
    }

    .skeleton-poster {
      aspect-ratio: 2 / 3;
    }

    .skeleton-cover {
      display: none;
    }

    @include for-desktop {
      .skeleton-hero {
        display: block;

        > :global(:not(.skeleton-cover)) {
          display: none;
        }
      }

      .skeleton-cover {
        display: block;
        height: 100%;
      }

      .skeleton-rows {
        display: grid;
        grid-auto-rows: 1fr;
      }

      .skeleton-row {
        grid-template-columns: var(--ni-24) var(--ni-72) minmax(0, 1fr);
        gap: var(--gap-m);

        &:first-child {
          border-block-start: none;
        }
      }
    }

    .skeleton-text {
      display: flex;
      flex-direction: column;
      gap: var(--gap-xs);
      min-width: 0;
    }
  }
</style>
