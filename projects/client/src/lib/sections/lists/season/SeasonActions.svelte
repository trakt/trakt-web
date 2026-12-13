<script lang="ts">
  import ShareButton from "$lib/components/buttons/share/ShareButton.svelte";
  import type { ListTarget } from "$lib/models/ListTarget";
  import ListAction from "$lib/sections/components/lists-drawer/ListAction.svelte";
  import { manageListsDrawerStore } from "$lib/sections/components/lists-drawer/manageListsDrawerStore";
  import MarkAsWatchedAction from "$lib/sections/media-actions/mark-as-watched/MarkAsWatchedAction.svelte";
  import { seasonLabel } from "$lib/utils/intl/seasonLabel.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import type { SeasonActionsProps } from "./SeasonActionsProps.ts";

  const {
    title,
    episodes,
    show,
    season,
    isLoading = false,
  }: SeasonActionsProps = $props();

  const target = $derived<ListTarget>({ type: "season", media: season });
</script>

<MarkAsWatchedAction
  style="dropdown-item"
  type="episode"
  {title}
  media={episodes}
  {show}
  {isLoading}
/>

<ListAction
  style="dropdown-item"
  {target}
  {title}
  onClick={() =>
    manageListsDrawerStore.open({ target, title, metaInfo: show.title })}
/>

<ShareButton
  style="dropdown-item"
  title={seasonLabel(season.number, show.title)}
  urlOverride={UrlBuilder.season(show.slug, season.number)}
  source={{ id: "season-menu", type: "season" }}
/>
