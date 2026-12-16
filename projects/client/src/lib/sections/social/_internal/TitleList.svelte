<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { TitleListProps } from "./TitleListProps.ts";
  import TitleRow from "./TitleRow.svelte";
  import TitleRowSkeleton from "./TitleRowSkeleton.svelte";

  const {
    titles,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    onLoadMore,
  }: TitleListProps = $props();

  const SKELETON_COUNT = 6;
</script>

{#if isLoading}
  <div class="trakt-title-list" aria-hidden="true">
    {#each { length: SKELETON_COUNT }, index (index)}
      <TitleRowSkeleton />
    {/each}
  </div>
{:else}
  <nav class="trakt-title-list" aria-label={m.list_title_shared_with_you()}>
    {#each titles as title (title.key)}
      <TitleRow {title} />
    {/each}

    {#if hasNextPage}
      <Button
        label={m.button_text_load_more()}
        variant="secondary"
        disabled={isFetchingNextPage}
        onclick={onLoadMore}
      >
        {m.button_text_load_more()}
      </Button>
    {/if}
  </nav>
{/if}

<style>
  .trakt-title-list {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xxs);
  }
</style>
