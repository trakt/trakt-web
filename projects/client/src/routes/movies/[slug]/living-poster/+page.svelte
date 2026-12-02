<script lang="ts">
  import { useQuery } from "$lib/features/query/useQuery";
  import { movieSummaryQuery } from "$lib/requests/queries/movies/movieSummaryQuery";
  import LivingPosterPage from "$lib/sections/living-poster/LivingPosterPage.svelte";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import { map } from "rxjs";
  import type { PageProps } from "./$types";

  const { params }: PageProps = $props();

  const movie = useQuery(
    fromRune(() => params.slug).pipe(
      map((slug) => movieSummaryQuery({ slug })),
    ),
  );
</script>

<LivingPosterPage type="movie" slug={params.slug} media={$movie.data} />
