<script lang="ts">
  import { useDiscover } from "$lib/features/filters/useDiscover";
  import Redirect from "$lib/components/router/Redirect.svelte";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import SmartListUpgradeBanner from "$lib/sections/banner/smart-list-upgrade/SmartListUpgradeBanner.svelte";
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
  import { useUserListSummary } from "$lib/sections/lists/user/useUserListSummary.ts";
  import ResponsiveNavbarStateSetter from "$lib/sections/navbar/ResponsiveNavbarStateSetter.svelte";
  import { DEFAULT_SHARE_COVER } from "$lib/utils/assets";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import type { PageProps } from "./$types";

  const { params }: PageProps = $props();

  const isMasthead = useIsListMasthead();

  const { list, isLoading } = $derived(
    useUserListSummary({
      userId: params.user,
      listId: params.list,
      withPosters: $isMasthead,
    }),
  );

  const { mode, current: currentDiscoverMode } = useDiscover();

  const listName = $derived($list?.name ?? "");
  const isMissing = $derived(!$isLoading && $list == null);

  const { current, options, urlBuilder } = $derived(
    useListSorting({ list: $list, type: "user-list" }),
  );
</script>

{#snippet listActions()}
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
  isIndexable={!isMissing}
>
  <ResponsiveNavbarStateSetter contentToggle="discover"
    contentCounts={$list ? { media: $list.count } : {}}
    hasFilters
    header={{
      title: listName,
      metaInfo:
        $list && !$isMasthead ? listMetaInfo : $currentDiscoverMode.text(),
      actions: $isMasthead ? undefined : listActions,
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

  <TraktPageCoverSetter />

  {#if $list?.convertedTo}
    <RenderFor audience="authenticated">
      <Redirect to={UrlBuilder.lists.smart.view($list.convertedTo.slug)} />
    </RenderFor>
  {/if}

  {#if $list}
    <SmartListUpgradeBanner list={$list} />

    {#if $isMasthead}
      <ListMasthead list={$list} variant="user" />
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

