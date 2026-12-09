<script lang="ts">
  import SectionList from "$lib/components/lists/section-list/SectionList.svelte";
  import { useUser } from "$lib/features/auth/stores/useUser.ts";
  import { GENRES } from "$lib/features/filters/_internal/genres.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import GenreTile from "./_internal/GenreTile.svelte";
  import { pickBrowseGenres } from "./pickBrowseGenres.ts";

  const TILE_COUNT = 7;

  const { user } = useUser();

  const drilldown = {
    href: "/discover/genres",
    label: m.button_label_view_all_genres(),
    source: { id: "browse-by-genre" },
    mode: "always" as const,
  };

  const items = $derived(
    pickBrowseGenres({
      loved: $user?.genres.loved ?? [],
      genres: GENRES,
      limit: TILE_COUNT,
    }).map((genre) => ({ key: genre, genre })),
  );
</script>

<div class="trakt-browse-by-genre">
  <SectionList
    id={{ scope: "browse-by-genre" }}
    {items}
    title={m.list_title_browse_by_genre()}
    {drilldown}
    --height-list="calc(var(--height-landscape-card-cover) + var(--layout-scrollbar-width))"
  >
    {#snippet item({ genre })}
      <GenreTile {genre} />
    {/snippet}
  </SectionList>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  /*
    With a mouse the row never scrolls: tiles that do not fit wrap onto a
    second line, which the fixed row height hides. View all has the rest.
  */
  @include for-mouse {
    .trakt-browse-by-genre :global(.section-list-horizontal-scroll) {
      flex-wrap: wrap;
      overflow: hidden;
    }
  }
</style>
