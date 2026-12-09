<script lang="ts">
  import { fromRune } from "$lib/utils/store/fromRune.svelte.ts";
  import type { Season } from "$lib/requests/models/Season";
  import type { ShowEntry } from "$lib/requests/models/ShowEntry.ts";
  import DrawerCastSection from "$lib/sections/summary/components/_internal/DrawerCastSection.svelte";
  import DrawerPeopleSection from "$lib/sections/summary/components/_internal/DrawerPeopleSection.svelte";
  import SeasonInfoSection from "./SeasonInfoSection.svelte";
  import { useIsRevampedSummaryHeader } from "$lib/sections/summary/components/media/header/useIsRevampedSummaryHeader.ts";
  import { useSeasonPeople } from "./useSeasonPeople.ts";

  const {
    show,
    season,
  }: {
    show: ShowEntry;
    season: Season;
  } = $props();

  const { crew, isLoading } = useSeasonPeople(
    fromRune(() => ({ slug: show.slug, season: season.number })),
  );

  const isRevampedHeader = useIsRevampedSummaryHeader();
</script>

<div class="season-overview-tab">
  <div class="season-overview-block">
    <SeasonInfoSection {season} {show} />
  </div>

  {#if $isRevampedHeader}
    <DrawerPeopleSection crew={$crew} type="show" isLoading={$isLoading} />
  {:else}
    <DrawerCastSection
      crew={$crew}
      type="show"
      spoiler={{ type: "season", media: season, show }}
      isLoading={$isLoading}
    />
  {/if}
</div>

<style lang="scss">
  .season-overview-tab {
    display: flex;
    flex-direction: column;
    gap: var(--gap-l);
  }

  .season-overview-block {
    display: flex;
    flex-direction: column;
    gap: var(--gap-s);
  }
</style>
