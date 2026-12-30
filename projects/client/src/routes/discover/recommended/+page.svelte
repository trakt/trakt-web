<script>
  import { useDiscover } from "$lib/features/filters/useDiscover";
  import * as m from "$lib/features/i18n/messages";
  import RecommendedModeToggles from "$lib/features/recommendations/RecommendedModeToggles.svelte";
  import TraktPage from "$lib/sections/layout/TraktPage.svelte";
  import TraktPageCoverSetter from "$lib/sections/layout/TraktPageCoverSetter.svelte";

  import RecommendedPaginatedList from "$lib/sections/lists/recommended/RecommendedPaginatedList.svelte";
  import NavbarStateSetter from "$lib/sections/navbar/NavbarStateSetter.svelte";
  import { ListTarget } from "$lib/sections/smart-lists/models/ListTarget";
  import { DEFAULT_SHARE_MOVIE_COVER } from "$lib/utils/assets";

  const { mode, current } = useDiscover();
  const metaInfo = $derived($current.text());
</script>

{#snippet titleActions()}
  <RecommendedModeToggles scope="page" />
{/snippet}

<TraktPage
  audience="authenticated"
  image={DEFAULT_SHARE_MOVIE_COVER}
  title={m.page_title_recommended_media()}
>
  <NavbarStateSetter
    hasFilters
    smartListTarget={ListTarget.Recommendations}
    header={{
      title: m.list_title_recommended(),
      metaInfo,
      actions: titleActions,
    }}
  />
  <TraktPageCoverSetter />

  <RecommendedPaginatedList type={$mode} />
</TraktPage>
