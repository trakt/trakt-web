<script lang="ts">
  import { useShareTitles } from "$lib/features/social-hub/useShareTitles";
  import SocialEmpty from "./SocialEmpty.svelte";
  import TitleList from "./TitleList.svelte";

  const { titles, isLoading, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useShareTitles();
</script>

{#if !$isLoading && $titles.length === 0}
  <SocialEmpty variant="titles" />
{:else}
  <TitleList
    titles={$titles}
    isLoading={$isLoading}
    hasNextPage={$hasNextPage}
    isFetchingNextPage={$isFetchingNextPage}
    onLoadMore={fetchNextPage}
  />
{/if}
