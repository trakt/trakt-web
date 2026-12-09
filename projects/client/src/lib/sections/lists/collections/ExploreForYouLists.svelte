<script lang="ts">
  import { useDiscover } from "$lib/features/filters/useDiscover";
  import UserList from "$lib/sections/lists/user/UserList.svelte";
  import type { CollectionMatch } from "./CollectionMatch.ts";
  import { reasonFor } from "./reasonFor.ts";

  const { matches }: { matches: ReadonlyArray<CollectionMatch> } = $props();

  const { mode } = useDiscover();
</script>

<div class="trakt-explore-for-you">
  {#each matches as match (match.list.id)}
    <div class="trakt-explore-for-you-match">
      <UserList list={match.list} type={$mode} />
      {#if match.titles.length > 0}
        <p class="small secondary ellipsis">{reasonFor(match.titles)}</p>
      {/if}
    </div>
  {/each}
</div>

<style>
  .trakt-explore-for-you {
    display: flex;
    flex-direction: column;
    gap: var(--content-gap);
  }

  .trakt-explore-for-you-match {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);

    p {
      padding-inline: var(--ni-4);
    }
  }
</style>
