<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import Toggler from "$lib/components/toggles/Toggler.svelte";
  import { GENRES } from "$lib/features/filters/_internal/genres.ts";
  import { FilterKey } from "$lib/features/filters/models/Filter.ts";
  import { useDiscover } from "$lib/features/filters/useDiscover";
  import * as m from "$lib/features/i18n/messages";
  import TraktPage from "$lib/sections/layout/TraktPage.svelte";
  import TraktPageCoverSetter from "$lib/sections/layout/TraktPageCoverSetter.svelte";
  import { toGenreTitle } from "$lib/sections/lists/genres/toGenreTitle.ts";
  import GenreTitlesList from "$lib/sections/lists/genres/GenreTitlesList.svelte";
  import NavbarStateSetter from "$lib/sections/navbar/NavbarStateSetter.svelte";
  import { ListTarget } from "$lib/sections/smart-lists/models/ListTarget";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import { DEFAULT_SHARE_MOVIE_COVER } from "$lib/utils/assets";
  import { toTranslatedGenre } from "$lib/utils/formatting/string/toTranslatedGenre.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";

  type GenreSort = "trending" | "popular";

  const ROUTE_ID = "/discover/genres/[genre]";
  const SORT_PARAM = "sort";

  const { mode, current } = useDiscover();

  const isMobile = useMedia(WellKnownMediaQuery.mobile);
  const isSmallTablet = useMedia(WellKnownMediaQuery.tabletSmall);

  let hasUndocked = $state(false);
  const isDocked = $derived(!hasUndocked && !$isMobile && !$isSmallTablet);

  const isCurrentRoute = $derived(page.route.id === ROUTE_ID);
  const genre = $derived(GENRES.find((value) => value === page.params.genre));
  const selection = $derived(page.url.searchParams.get(FilterKey.Genres));
  const sort = $derived<GenreSort>(
    page.url.searchParams.get(SORT_PARAM) === "popular"
      ? "popular"
      : "trending",
  );

  const title = $derived(
    genre
      ? toGenreTitle({
          selection,
          fallback: genre,
          genres: GENRES,
          translate: toTranslatedGenre,
        })
      : "",
  );

  const sortOptions = [
    {
      value: "trending" as const,
      text: m.list_title_trending,
      label: m.list_title_trending,
    },
    {
      value: "popular" as const,
      text: m.list_title_most_popular,
      label: m.list_title_most_popular,
    },
  ];

  const replaceUrl = (url: URL) =>
    // eslint-disable-next-line svelte/no-navigation-without-resolve
    goto(url, { replaceState: true, keepFocus: true, noScroll: true });

  const onSortChange = (value: GenreSort) => {
    const url = new URL(page.url);
    url.searchParams.set(SORT_PARAM, value);
    replaceUrl(url);
  };

  $effect(() => {
    if (!isCurrentRoute) return;
    if (genre) return;

    // eslint-disable-next-line svelte/no-navigation-without-resolve
    goto(UrlBuilder.discover(), { replaceState: true });
  });

  $effect(() => {
    if (!isCurrentRoute) return;
    if (!genre) return;
    if (selection) return;

    const url = new URL(page.url);
    url.searchParams.set(FilterKey.Genres, genre);
    replaceUrl(url);
  });
</script>

{#snippet sortToggle()}
  <Toggler
    value={sort}
    onChange={onSortChange}
    options={sortOptions}
    variant="selected-icon"
  />
{/snippet}

<TraktPage audience="authenticated" image={DEFAULT_SHARE_MOVIE_COVER} {title}>
  <NavbarStateSetter
    hasFilters
    showFilters={!isDocked}
    smartListTarget={sort === "popular"
      ? ListTarget.Popular
      : ListTarget.Trending}
    header={{
      title,
      metaInfo: $current.text(),
      titleActions: sortToggle,
    }}
  />

  <TraktPageCoverSetter />

  {#if genre && selection}
    <GenreTitlesList
      {sort}
      type={$mode}
      {isDocked}
      onUndock={() => (hasUndocked = true)}
    />
  {/if}
</TraktPage>
