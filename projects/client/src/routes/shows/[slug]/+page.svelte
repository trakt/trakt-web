<script lang="ts">
  import { goto } from "$app/navigation";
  import { navigating, page } from "$app/state";
  import { useParameters } from "$lib/features/parameters/useParameters";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import TraktPage from "$lib/sections/layout/TraktPage.svelte";
  import { useUserSeason } from "$lib/sections/lists/stores/useUserSeason";
  import NavbarStateSetter from "$lib/sections/navbar/NavbarStateSetter.svelte";
  import ShowSummary from "$lib/sections/summary/ShowSummary.svelte";
  import { findActiveSeason } from "$lib/utils/media/findActiveSeason";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import type { PageProps } from "./$types";
  import { useShow } from "./useShow";
  import { useShowVideos } from "./useShowVideos";

  const { params }: PageProps = $props();

  const slug$ = fromRune(() => params.slug);

  const {
    show,
    intl,
    studios,
    crew,
    seasons,
    streamOn,
    isLoading,
    sentiment,
    realityCheck,
  } = useShow(slug$);

  const videos = useShowVideos({ slug: slug$ });

  const currentSeason = $derived(
    parseInt(page.url.searchParams.get("season") ?? ""),
  );

  const showId$ = fromRune(() => $show?.id);
  const lastWatchedSeason = useUserSeason(showId$);

  const { search } = useParameters();
  const goToSeason = (slug: string, season: number) => {
    /*
     * TODO: Consider implementing a custom navigation helper within useParameters
     * to simplify URL management with query parameters, reducing the need for
     * manual parameter handling throughout the application.
     */
    goto(
      UrlBuilder.show(slug, {
        ...Object.fromEntries(page.url.searchParams),
        ...Object.fromEntries($search),
        season,
      }),
      {
        replaceState: true,
        noScroll: true,
        keepFocus: true,
      },
    );
  };

  const effectiveSeason = $derived.by(() => {
    if (!isNaN(currentSeason)) return currentSeason;
    if ($seasons == null || $seasons.length === 0) return NaN;

    return findActiveSeason({
      seasons: $seasons,
      lastWatchedSeason: $lastWatchedSeason,
    });
  });

  $effect.pre(() => {
    if (!isNaN(currentSeason)) return;
    if ($show == null || isNaN(effectiveSeason)) return;

    const slug = $show.slug;
    const season = effectiveSeason;
    const pathname = page.url.pathname;
    const state = { isCurrent: true };

    const arrived = navigating.complete?.catch(() => undefined);

    (arrived ?? Promise.resolve()).then(() => {
      if (!state.isCurrent || page.url.pathname !== pathname) return;
      goToSeason(slug, season);
    });

    return () => {
      state.isCurrent = false;
    };
  });

  const hasCoreData = $derived(
    $show != null && $intl != null && $studios != null && $crew != null &&
      $seasons != null,
  );
  const isReady = $derived(
    !$isLoading && !isNaN(effectiveSeason) && hasCoreData,
  );
</script>

<TraktPage
  audience="all"
  title={$intl?.title ?? $show?.title}
  info={$show}
  image={$show?.poster.url.thumb ?? $show?.cover.url.thumb}
  type="show"
  hasDynamicContent={true}
>
  <RenderFor audience="authenticated">
    <NavbarStateSetter mode="minimal" />
  </RenderFor>

  {#if isReady}
    <ShowSummary
      media={$show!}
      intl={$intl!}
      studios={$studios!}
      crew={$crew!}
      seasons={$seasons!}
      streamOn={$streamOn}
      videos={$videos}
      sentiment={$sentiment}
      realityCheck={$realityCheck}
      currentSeason={effectiveSeason}
    />
  {:else}
    <!-- TODO: remove this when we have empty state, currently prevents content jumps -->
    <RenderFor audience="all" device={["tablet-sm", "tablet-lg", "desktop"]}>
      <div style="height: 100dvh; display:flex"></div>
    </RenderFor>
  {/if}
</TraktPage>
