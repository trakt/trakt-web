<script lang="ts">
  import { useQuery } from "$lib/features/query/useQuery";
  import { showSummaryQuery } from "$lib/requests/queries/shows/showSummaryQuery";
  import LivingPosterPage from "$lib/sections/living-poster/LivingPosterPage.svelte";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import { map } from "rxjs";
  import type { PageProps } from "./$types";

  const { params }: PageProps = $props();

  const show = useQuery(
    fromRune(() => params.slug).pipe(map((slug) => showSummaryQuery({ slug }))),
  );
</script>

<LivingPosterPage type="show" slug={params.slug} media={$show.data} />
