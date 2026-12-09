<script lang="ts">
  import { movieListsQuery } from "$lib/requests/queries/movies/movieListsQuery.ts";
  import { showListsQuery } from "$lib/requests/queries/shows/showListsQuery.ts";
  import { usePaginatedListQuery } from "$lib/sections/lists/stores/usePaginatedListQuery.ts";
  import type { CollectionSource } from "./CollectionSource.ts";
  import type { CollectionTitle } from "./CollectionTitle.ts";

  const LISTS_PER_TITLE = 20;

  const {
    title,
    onSource,
  }: {
    title: CollectionTitle;
    onSource: (source: CollectionSource) => void;
  } = $props();

  const params = {
    slug: title.slug,
    type: "official" as const,
    limit: LISTS_PER_TITLE,
  };

  const { list, isLoading } = usePaginatedListQuery(
    title.type === "movie" ? movieListsQuery(params) : showListsQuery(params),
  );

  $effect(() => {
    if ($isLoading) return;
    onSource({ title, lists: $list });
  });
</script>
