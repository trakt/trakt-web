<script lang="ts">
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import TraktPage from "$lib/sections/layout/TraktPage.svelte";
  import NavbarStateSetter from "$lib/sections/navbar/NavbarStateSetter.svelte";
  import MovieSummary from "$lib/sections/summary/MovieSummary.svelte";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import type { PageProps } from "./$types";
  import { useMovie } from "./useMovie";
  import SummaryPageStage from "$lib/sections/summary/SummaryPageStage.svelte";

  const { params }: PageProps = $props();

  const {
    movie,
    intl,
    studios,
    crew,
    streamOn,
    isLoading,
    videos,
    sentiment,
    realityCheck,
    youtubeSpecial,
  } = useMovie(fromRune(() => params.slug));
</script>

<TraktPage
  audience="all"
  title={$intl?.title ?? $movie?.title}
  info={$movie}
  image={$movie?.poster.url.thumb ?? $movie?.cover.url.thumb}
  type="movie"
  hasDynamicContent={true}
>
  <RenderFor audience="authenticated">
    <NavbarStateSetter mode="minimal" />
  </RenderFor>

  <!-- Keyed by title: opening the next one holds again until it is ready. -->
  {#key params.slug}
    <SummaryPageStage
      type="movie"
      isLoaded={Boolean(!$isLoading && $movie && $studios && $crew && $intl)}
    >
      {#if $movie && $studios && $crew && $intl}
        <MovieSummary
          media={$movie}
          studios={$studios}
          crew={$crew}
          intl={$intl}
          streamOn={$streamOn}
          videos={$videos}
          sentiment={$sentiment}
          realityCheck={$realityCheck}
          youtubeSpecial={$youtubeSpecial}
        />
      {/if}
    </SummaryPageStage>
  {/key}
</TraktPage>
