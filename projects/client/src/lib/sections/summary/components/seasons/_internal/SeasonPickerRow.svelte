<script lang="ts">
  import ListLabel from "$lib/components/lists/ListLabel.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import SeasonDropdown from "$lib/sections/lists/season/SeasonDropdown.svelte";
  import SeasonPills from "$lib/sections/lists/season/SeasonPills.svelte";
  import { hasSeasonPills } from "./hasSeasonPills.ts";
  import type { SeasonPickerRowProps } from "./SeasonPickerRowProps.ts";

  /*
    The seasons as the summary page shows them: a caps label with a pill per
    season beside it, each a tap away. Only a long run of seasons folds into a
    menu.
  */
  const { show, seasons, currentSeason, urlBuilder }: SeasonPickerRowProps =
    $props();
</script>

<div class="trakt-season-picker-row">
  <ListLabel title={m.list_title_seasons()} />

  {#if hasSeasonPills(seasons)}
    <SeasonPills showSlug={show.slug} {seasons} {currentSeason} {urlBuilder} />
  {:else}
    <SeasonDropdown
      showSlug={show.slug}
      {seasons}
      {currentSeason}
      {urlBuilder}
      variant="pill"
    />
  {/if}
</div>

<style lang="scss">
  /* Label and pills share one 44px line; pills that outgrow it drop under
     the label rather than squeezing it. */
  .trakt-season-picker-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    column-gap: var(--gap-s);
    row-gap: 0;

    min-height: var(--ni-44);

    > :global(.trakt-list-label) {
      flex: 1 0 auto;
    }
  }
</style>
