<script lang="ts">
  import { useUser } from "$lib/features/auth/stores/useUser.ts";
  import { useDiscover } from "$lib/features/filters/useDiscover";
  import * as m from "$lib/features/i18n/messages";
  import TraktPage from "$lib/sections/layout/TraktPage.svelte";
  import TraktPageCoverSetter from "$lib/sections/layout/TraktPageCoverSetter.svelte";
  import FavoritesListPaginated from "$lib/sections/lists/favorites/FavoritesListPaginated.svelte";
  import { useListSorting } from "$lib/sections/lists/user/_internal/useListSorting.ts";
  import ListSortActions from "$lib/sections/lists/user/ListSortActions.svelte";
  import ResponsiveNavbarStateSetter from "$lib/sections/navbar/ResponsiveNavbarStateSetter.svelte";
  import { DEFAULT_SHARE_COVER } from "$lib/utils/assets";
  import type { PageProps } from "./$types";

  const { params }: PageProps = $props();

  const { mode, current: currentDiscoverMode } = useDiscover();
  const { user } = useUser();

  const { current, options, lockedOptions, urlBuilder } = $derived(
    useListSorting({
      type: "favorites",
      slug: params.slug,
      hasVipSorts: $user?.isVip,
    }),
  );
</script>

<TraktPage
  audience="all"
  image={DEFAULT_SHARE_COVER}
  title={m.page_title_favorites()}
>
  <TraktPageCoverSetter />

  <ResponsiveNavbarStateSetter contentToggle="discover"
    header={{
      title: m.list_title_favorites(),
      metaInfo: $currentDiscoverMode.text(),
    }}
  >
    {#snippet headerActions()}
      <ListSortActions
        {options}
        {lockedOptions}
        {urlBuilder}
        current={$current}
      />
    {/snippet}
  </ResponsiveNavbarStateSetter>

  <FavoritesListPaginated
    slug={params.slug}
    mode={$mode}
    sortBy={$current.sorting.value}
    sortHow={$current.sortHow}
  />
</TraktPage>
