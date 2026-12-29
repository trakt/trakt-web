<script lang="ts">
  import * as m from "$lib/features/i18n/messages";
  import RelatedModeToggles from "$lib/features/recommendations/RelatedModeToggles.svelte";
  import type { MediaType } from "$lib/requests/models/MediaType";
  import TraktPage from "$lib/sections/layout/TraktPage.svelte";
  import NavbarStateSetter from "$lib/sections/navbar/NavbarStateSetter.svelte";
  import {
    DEFAULT_SHARE_MOVIE_COVER,
    DEFAULT_SHARE_SHOW_COVER,
  } from "$lib/utils/assets";
  import RelatedPaginatedList from "./RelatedPaginatedList.svelte";

  const { type, slug }: { type: MediaType; slug: string } = $props();

  const title = $derived(
    type === "movie"
      ? m.list_title_related_movies()
      : m.list_title_related_shows(),
  );
</script>

{#snippet titleActions()}
  <RelatedModeToggles />
{/snippet}

<TraktPage
  audience="all"
  {title}
  image={type === "movie"
    ? DEFAULT_SHARE_MOVIE_COVER
    : DEFAULT_SHARE_SHOW_COVER}
>
  <NavbarStateSetter header={{ title, actions: titleActions }} />

  <RelatedPaginatedList {type} {slug} />
</TraktPage>
