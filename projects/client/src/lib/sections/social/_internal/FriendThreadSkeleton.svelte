<script lang="ts">
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import ThreadGroupSkeleton from "./ThreadGroupSkeleton.svelte";
</script>

<div class="trakt-friend-thread-skeleton" aria-hidden="true">
  <div class="thread-header">
    <Skeleton width="var(--ni-44)" height="var(--ni-44)" radius="50%" />
    <Skeleton width="40%" height="var(--ni-20)" />
  </div>

  <div class="thread-content">
    <ThreadGroupSkeleton />
  </div>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;
  @use "./threadPanel" as *;

  .trakt-friend-thread-skeleton {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);

    .thread-header {
      display: flex;
      align-items: center;
      gap: var(--gap-s);
    }

    @include for-desktop {
      @include thread-panel;

      gap: 0;

      .thread-content {
        @include thread-scroll;
      }
    }
  }
</style>
