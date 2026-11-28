<script lang="ts">
  import type { Season } from "$lib/requests/models/Season.ts";
  import type { ShowEntry } from "$lib/requests/models/ShowEntry.ts";
  import { fromRune } from "$lib/utils/store/fromRune.svelte.ts";
  import { useCaughtUpSeason } from "../recap/useCaughtUpSeason.ts";
  import MovieLorePill from "./MovieLorePill.svelte";

  const {
    show,
    seasons,
  }: {
    show: Pick<ShowEntry, "id" | "slug" | "title" | "type">;
    seasons: ReadonlyArray<Season>;
  } = $props();

  const caughtUpSeason = useCaughtUpSeason(
    fromRune(() => ({
      showId: show.id,
      seasons: seasons.filter(({ number }) => number === 1),
    })),
  );
</script>

{#if $caughtUpSeason !== 1}
  <MovieLorePill media={show} />
{/if}
