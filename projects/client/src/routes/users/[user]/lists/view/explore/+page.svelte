<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import Redirect from "$lib/components/router/Redirect.svelte";
  import Toggler from "$lib/components/toggles/Toggler.svelte";
  import { useToggler } from "$lib/components/toggles/useToggler.ts";
  import { useIsMe } from "$lib/features/auth/stores/useIsMe";
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag";
  import { useFeatureFlag } from "$lib/features/feature-flag/useFeatureFlag";
  import { useDiscover } from "$lib/features/filters/useDiscover";
  import * as m from "$lib/features/i18n/messages.ts";
  import CollectionsForYouMatches from "$lib/sections/lists/collections/CollectionsForYouMatches.svelte";
  import type { CollectionsForYouResult } from "$lib/sections/lists/collections/CollectionsForYouResult.ts";
  import ExploreForYouLists from "$lib/sections/lists/collections/ExploreForYouLists.svelte";
  import type { ExploreListsOption } from "$lib/sections/lists/collections/ExploreListsOption.ts";
  import ExplorePaginatedLists from "$lib/sections/lists/collections/ExplorePaginatedLists.svelte";
  import { parseExploreListsOption } from "$lib/sections/lists/collections/parseExploreListsOption.ts";
  import { pickExploreListsOption } from "$lib/sections/lists/collections/pickExploreListsOption.ts";
  import TraktPage from "$lib/sections/layout/TraktPage.svelte";
  import TraktPageCoverSetter from "$lib/sections/layout/TraktPageCoverSetter.svelte";
  import ResponsiveNavbarStateSetter from "$lib/sections/navbar/ResponsiveNavbarStateSetter.svelte";
  import { DEFAULT_SHARE_COVER } from "$lib/utils/assets";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import type { PageProps } from "./$types";

  const MAX_COLLECTIONS = 30;
  const TAB_PARAM = "tab";

  const { params }: PageProps = $props();
  const { isMe } = $derived(useIsMe(params.user));
  const { mode, current } = useDiscover();

  const { isEnabled } = useFeatureFlag();
  const hasCollectionsForYou = isEnabled(FeatureFlag.CollectionsForYou);

  const { options: allOptions } = useToggler("exploreLists");

  let result = $state<CollectionsForYouResult>({
    matches: [],
    isSettled: false,
  });

  const chosen = $derived(
    parseExploreListsOption(page.url.searchParams.get(TAB_PARAM)),
  );
  const hasMatches = $derived(result.matches.length > 0);
  const isReady = $derived(
    (chosen !== null && chosen !== "for-you") || result.isSettled,
  );
  const option = $derived(pickExploreListsOption({ chosen, hasMatches }));
  const options = $derived(
    hasMatches ? allOptions : allOptions.filter((o) => o.value !== "for-you"),
  );

  function onChange(tab: ExploreListsOption) {
    const url = new URL(page.url);
    url.searchParams.set(TAB_PARAM, tab);
    // eslint-disable-next-line svelte/no-navigation-without-resolve
    goto(url, { replaceState: true, noScroll: true, keepFocus: true });
  }
</script>

<TraktPage
  audience="authenticated"
  image={DEFAULT_SHARE_COVER}
  title={m.page_title_lists()}
>
  {#if !$isMe}
    <Redirect to={UrlBuilder.profile.user(params.user)} />
  {:else if !$hasCollectionsForYou}
    <Redirect to={UrlBuilder.lists.user(params.user)} />
  {/if}

  <TraktPageCoverSetter />

  <ResponsiveNavbarStateSetter
    contentToggle="discover"
    hasFilters
    header={{ title: m.list_title_explore_lists(), metaInfo: $current.text() }}
  />

  {#if $isMe && $hasCollectionsForYou}
    <CollectionsForYouMatches
      mode={$mode}
      limit={MAX_COLLECTIONS}
      onResult={(next) => (result = next)}
    />

    {#if isReady}
      <div class="trakt-explore-lists-toggle">
        <Toggler
          value={option}
          {onChange}
          {options}
          ariaLabel={m.list_title_explore_lists()}
        />
      </div>

      {#if option === "for-you"}
        <ExploreForYouLists matches={result.matches} />
      {:else}
        <ExplorePaginatedLists {option} />
      {/if}
    {/if}
  {/if}
</TraktPage>

<style>
  .trakt-explore-lists-toggle {
    display: flex;
  }
</style>
