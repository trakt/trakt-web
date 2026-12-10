<script lang="ts">
  import FilterButton from "../components/filter/FilterButton.svelte";
  import { useNavbarState } from "../useNavbarState";

  const { state: navbarState } = useNavbarState();
</script>

{@render $navbarState.headerActions?.()}
{#if $navbarState.showFilters}
  <FilterButton
    isDisabled={!$navbarState.hasFilters}
    smartListTarget={$navbarState.smartListTarget}
  />
{/if}
