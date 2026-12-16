<script lang="ts">
  import LoadingIndicator from "$lib/components/icons/LoadingIndicator.svelte";
  import { useUser } from "$lib/features/auth/stores/useUser";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { ListTarget } from "$lib/models/ListTarget";
  import type { UserList } from "$lib/requests/queries/users/userListsQuery.ts";
  import { useAllPersonalLists } from "$lib/stores/useAllPersonalLists";
  import { useListedOnIds } from "$lib/stores/useListedOnIds";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import ListDropdownItem from "./ListDropdownItem.svelte";
  import { useSharedListIds } from "./_internal/useSharedListIds.ts";
  import WatchlistDropdownItem from "./_internal/WatchlistDropdownItem.svelte";

  const { target, title }: { target: ListTarget; title: string } = $props();

  const { lists, isLoading: isLoadingLists } = useAllPersonalLists();
  const target$ = fromRune(() => target);
  const { listedOnIds, isLoading: isLoadingIds } = useListedOnIds({ target$ });
  const { sharedListIds, isLoading: isLoadingShared } = useSharedListIds();
  const { user } = useUser();

  const listedOnIdsSet = $derived(new Set($listedOnIds));
  const sortedLists = $derived(
    $lists.toSorted(
      (a, b) =>
        Number(listedOnIdsSet.has(b.id)) - Number(listedOnIdsSet.has(a.id)),
    ),
  );

  const isOwned = (list: UserList) => list.ownerId === $user.id;
  const isShared = (list: UserList) => $sharedListIds.has(list.id);
  const categories = $derived(
    [
      {
        key: "personal",
        title: m.list_title_personal_lists(),
        lists: sortedLists.filter((list) => isOwned(list) && !isShared(list)),
      },
      {
        key: "shared",
        title: m.list_title_shared_lists(),
        lists: sortedLists.filter((list) => !isOwned(list) || isShared(list)),
      },
    ].filter((category) => category.lists.length > 0),
  );

  const isLoading = $derived(
    !$user.id ||
      ($lists.length === 0 &&
        ($isLoadingIds || $isLoadingLists || $isLoadingShared)),
  );
</script>

<div class="trakt-lists-options">
  {#if target.type === "movie" || target.type === "show"}
    <ul>
      <WatchlistDropdownItem media={target.media} type={target.type} {title} />
    </ul>
  {/if}

  {#if isLoading}
    <LoadingIndicator size="small" />
  {:else}
    {#each categories as category (category.key)}
      <p class="lists-options-title">{category.title}</p>

      <ul aria-label={category.title}>
        {#each category.lists as list (list.id)}
          <ListDropdownItem
            {title}
            {list}
            {target}
            isListed={listedOnIdsSet.has(list.id)}
          />
        {/each}
      </ul>
    {/each}
  {/if}
</div>

<style>
  .trakt-lists-options {
    display: grid;
    gap: var(--lists-options-gap, var(--gap-xs));
  }

  ul {
    display: grid;
    gap: var(--lists-options-gap, var(--gap-xs));

    margin: 0;
    padding: 0;
    list-style: none;
  }

  .lists-options-title {
    font-size: var(--font-size-tag);
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;

    color: var(--lists-options-title-color, var(--color-text-secondary));
  }
</style>
