<script lang="ts">
  import GridList from "$lib/components/lists/grid-list/GridList.svelte";
  import { GENRES } from "$lib/features/filters/_internal/genres.ts";
  import { toTranslatedGenre } from "$lib/utils/formatting/string/toTranslatedGenre.ts";
  import GenreTile from "./_internal/GenreTile.svelte";

  const items = GENRES.toSorted((a, b) =>
    toTranslatedGenre(a).localeCompare(toTranslatedGenre(b)),
  ).map((genre) => ({ key: genre, genre }));
</script>

<div class="trakt-all-genres-list">
  <GridList
    id="view-all-genres"
    {items}
    --width-item="var(--width-landscape-card)"
  >
    {#snippet item({ genre })}
      <GenreTile {genre} />
    {/snippet}
  </GridList>
</div>

<style>
  .trakt-all-genres-list {
    display: flex;
    flex-direction: column;
    gap: calc(var(--list-header-gap) + var(--ni-2));
  }
</style>
