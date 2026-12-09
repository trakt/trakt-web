<script lang="ts">
  import * as m from "$lib/features/i18n/messages";
  import TraktPage from "$lib/sections/layout/TraktPage.svelte";
  import TraktPageCoverSetter from "$lib/sections/layout/TraktPageCoverSetter.svelte";
  import AllGenresList from "$lib/sections/lists/genres/AllGenresList.svelte";
  import NavbarStateSetter from "$lib/sections/navbar/NavbarStateSetter.svelte";
  import { DEFAULT_SHARE_MOVIE_COVER } from "$lib/utils/assets";

  const title = m.list_title_browse_by_genre();
</script>

<TraktPage audience="authenticated" image={DEFAULT_SHARE_MOVIE_COVER} {title}>
  <NavbarStateSetter showFilters={false} header={{ title }} />

  <TraktPageCoverSetter />

  <AllGenresList />
</TraktPage>
