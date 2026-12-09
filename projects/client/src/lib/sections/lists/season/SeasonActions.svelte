<script lang="ts">
  import type { ListTarget } from "$lib/models/ListTarget";
  import ListAction from "$lib/sections/components/lists-drawer/ListAction.svelte";
  import { manageListsDrawerStore } from "$lib/sections/components/lists-drawer/manageListsDrawerStore";
  import MarkAsWatchedAction from "$lib/sections/media-actions/mark-as-watched/MarkAsWatchedAction.svelte";
  import ShareAction from "$lib/sections/media-actions/share/ShareAction.svelte";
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

<ShareAction
  {title}
  source="season-menu"
  target={{ type: "season", showSlug: show.slug, season: season.number }}
/>
