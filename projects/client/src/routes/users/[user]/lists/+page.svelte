<script lang="ts">
  import Redirect from "$lib/components/router/Redirect.svelte";
  import { useIsMe } from "$lib/features/auth/stores/useIsMe";
  import { useUser } from "$lib/features/auth/stores/useUser";
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag";
  import { useFeatureFlag } from "$lib/features/feature-flag/useFeatureFlag";
  import { useDiscover } from "$lib/features/filters/useDiscover";
  import * as m from "$lib/features/i18n/messages.ts";
  import TraktPage from "$lib/sections/layout/TraktPage.svelte";
  import TraktPageCoverSetter from "$lib/sections/layout/TraktPageCoverSetter.svelte";
  import CollectionsForYou from "$lib/sections/lists/collections/CollectionsForYou.svelte";
  import MyLists from "$lib/sections/lists/user/MyLists.svelte";
  import WatchList from "$lib/sections/lists/watchlist/WatchList.svelte";
  import NavbarStateSetter from "$lib/sections/navbar/NavbarStateSetter.svelte";
  import SmartListNudgeBar from "$lib/sections/smart-list-nudges/SmartListNudgeBar.svelte";
  import { DEFAULT_SHARE_COVER } from "$lib/utils/assets";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import type { PageProps } from "./$types";

  const { params }: PageProps = $props();

  const { mode } = useDiscover();
  const { user } = useUser();

  const { isMe } = $derived(useIsMe(params.user));

  const { isEnabled } = useFeatureFlag();
  const hasCollectionsForYou = isEnabled(FeatureFlag.CollectionsForYou);
</script>

<TraktPage
  audience="authenticated"
  image={DEFAULT_SHARE_COVER}
  title={m.page_title_lists()}
  filterScope="global"
>
  {#if !$isMe}
    <Redirect to={UrlBuilder.profile.user(params.user)} />
  {/if}

  <TraktPageCoverSetter />

  <NavbarStateSetter contentToggle="discover" hasFilters />

  {#if $isMe}
    <SmartListNudgeBar />
  {/if}

  <WatchList
    drilldownLabel={m.button_label_view_all_watchlist_items()}
    type={$mode}
    showMeta
  />

  <MyLists slug={$user.slug} mode={$mode} />

  {#if $isMe && $hasCollectionsForYou}
    <CollectionsForYou mode={$mode} slug={$user.slug} />
  {/if}
</TraktPage>
