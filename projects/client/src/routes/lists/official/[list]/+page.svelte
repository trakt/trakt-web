<script lang="ts">
  import { useDiscover } from "$lib/features/filters/useDiscover";
  import TraktPage from "$lib/sections/layout/TraktPage.svelte";
  import TraktPageCoverSetter from "$lib/sections/layout/TraktPageCoverSetter.svelte";
  import ListMasthead from "$lib/sections/lists/components/list-masthead/ListMasthead.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { useIsListMasthead } from "$lib/sections/lists/components/list-masthead/useIsListMasthead.ts";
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

  const isMasthead = useIsListMasthead();

  const { list, isLoading } = $derived(
    useListSummary({
      listId: params.list,
      withPosters: $isMasthead,
    }),
  );

  const listName = $derived($list?.name ?? "");

  const { current, options, urlBuilder } = $derived(
    useListSorting({ list: $list, type: "user-list" }),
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
    contentCounts={$list ? { media: $list.count } : {}}
    hasFilters
    header={{
      title: listName,
      metaInfo:
        $list && !$isMasthead ? listMetaInfo : $currentDiscoverMode.text(),
      actions: $isMasthead ? undefined : actions,
    }}
  >
    {#snippet headerActions()}
      <ListSortActions
        {options}
        {urlBuilder}
        current={$current}
        disabled={$isLoading}
      />
    {/snippet}
  </ResponsiveNavbarStateSetter>

  {#if !$isLoading && $list}
    {#if $isMasthead}
      <ListMasthead list={$list} variant="official" />
    {/if}

    <UserListPaginatedList
      list={$list}
      type={$mode}
      headerLabel={$isMasthead ? m.see_all_header_label_titles() : undefined}
      sortBy={$current.sorting.value}
      sortHow={$current.sortHow}
    />
  {/if}
</TraktPage>
