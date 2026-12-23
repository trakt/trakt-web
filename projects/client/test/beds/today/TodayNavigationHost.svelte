<script lang="ts">
  import { useParameters } from "$lib/features/parameters/useParameters.ts";
  import NavbarStateSetter from "$lib/sections/navbar/NavbarStateSetter.svelte";
  import { useNavbarState } from "$lib/sections/navbar/useNavbarState.ts";
  import TodayNavbarEntry from "$lib/sections/today/TodayNavbarEntry.svelte";
  import TodayOverview from "$lib/sections/today/TodayOverview.svelte";

  let isOnToday = $state(false);

  const { state: navbarState } = useNavbarState();
  useParameters().update({ ignore_watched: false });
</script>

{#if isOnToday}
  <TodayOverview />
{:else}
  <NavbarStateSetter hasFilters />
  {#if $navbarState.hasFilters}
    <TodayNavbarEntry />
  {/if}
  <button onclick={() => (isOnToday = true)}>Go to today</button>
{/if}
