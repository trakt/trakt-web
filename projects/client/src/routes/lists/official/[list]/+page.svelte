<script lang="ts">
  import { useUser } from "$lib/features/auth/stores/useUser.ts";
  import { useDiscover } from "$lib/features/filters/useDiscover";
  import TraktPage from "$lib/sections/layout/TraktPage.svelte";
  import TraktPageCoverSetter from "$lib/sections/layout/TraktPageCoverSetter.svelte";
  import ListMeta from "$lib/sections/lists/components/ListMeta.svelte";
  import { useListSorting } from "$lib/sections/lists/user/_internal/useListSorting.ts";
  import ListActions from "$lib/sections/lists/user/ListActions.svelte";
  import ListSortActions from "$lib/sections/lists/user/ListSortActions.svelte";
  import UserListPaginatedList from "$lib/sections/lists/user/UserListPaginatedList.svelte";
  import ResponsiveNavbarStateSetter from "$lib/sections/navbar/ResponsiveNavbarStateSetter.svelte";
  import { DEFAULT_SHARE_COVER } from "$lib/utils/assets";
  import type { PageProps } from "../[list]/$types";
  import { useListSummary } from "./useListSummary";

  const { params }: PageProps = $props();

  const { mode, current: currentDiscoverMode } = useDiscover();
  const { user } = useUser();

  const { list, isLoading } = $derived(
    useListSummary({
      listId: params.list,
    }),
  );

  const listName = $derived($list?.name ?? "");

  const { current, options, lockedOptions, urlBuilder } = $derived(
    useListSorting({
      list: $list,
      type: "user-list",
      hasVipSorts: $user?.isVip,
    }),
  );
</script>

{#snippet actions()}
  {#if $list}
    <ListActions list={$list} />
  {/if}
{/snippet}

{#snippet listMetaInfo()}
  {#if $list}
    <ListMeta
      list={$list}
      metaText={$currentDiscoverMode.text()}
      showOwner={false}
    />
  {/if}
{/snippet}

<TraktPage
  audience="all"
  image={DEFAULT_SHARE_COVER}
  title={listName}
  hasDynamicContent={true}
>
  <TraktPageCoverSetter />

  <ResponsiveNavbarStateSetter contentToggle="discover"
    hasFilters
    header={{
      title: listName,
      metaInfo: $list ? listMetaInfo : $currentDiscoverMode.text(),
      actions,
    }}
  >
    {#snippet headerActions()}
      <ListSortActions
        {options}
        {lockedOptions}
        {urlBuilder}
        current={$current}
        disabled={$isLoading}
      />
    {/snippet}
  </ResponsiveNavbarStateSetter>

  {#if !$isLoading && $list}
    <UserListPaginatedList
      list={$list}
      type={$mode}
      sortBy={$current.sorting.value}
      sortHow={$current.sortHow}
    />
  {/if}
</TraktPage>
