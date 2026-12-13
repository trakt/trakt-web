<script lang="ts">
  import ShareButton from "$lib/components/buttons/share/ShareButton.svelte";
  import type { ReleasesCalendarEntry } from "$lib/requests/queries/calendars/releasesCalendarQuery";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import type { ListTarget } from "$lib/models/ListTarget";
  import { manageListsDrawerStore } from "$lib/sections/components/lists-drawer/manageListsDrawerStore";
  import ListAction from "$lib/sections/components/lists-drawer/ListAction.svelte";
  import MarkAsWatchedAction from "$lib/sections/media-actions/mark-as-watched/MarkAsWatchedAction.svelte";
  import WatchlistAction from "$lib/sections/media-actions/watchlist/WatchlistAction.svelte";
  import { hasAired } from "$lib/utils/media/hasAired";
  import { episodeMetaInfo } from "$lib/utils/intl/episodeMetaInfo.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import CalendarItem from "./CalendarItem.svelte";

  type ReleasesCalendarItemProps = {
    item: ReleasesCalendarEntry;
    variant?: "default" | "summary";
  };

  const {
    item,
    variant = "default",
  }: ReleasesCalendarItemProps = $props();

  const listTarget = $derived("show" in item ? item.show : item);
  const target = $derived<ListTarget>({
    type: listTarget.type,
    media: listTarget,
  });
</script>

{#snippet popupActions()}
  <RenderFor audience="authenticated">
    <WatchlistAction
      style="dropdown-item"
      title={listTarget.title}
      type={listTarget.type}
      media={listTarget}
    />

    {#if hasAired(item)}
      {#if "show" in item}
        <MarkAsWatchedAction
          style="dropdown-item"
          type="episode"
          title={item.title}
          show={item.show}
          media={item}
          mode="hybrid"
        />
      {:else}
        <MarkAsWatchedAction
          style="dropdown-item"
          title={item.title}
          type={item.type}
          media={item}
        />
      {/if}
    {/if}

    <ListAction
      style="dropdown-item"
      {target}
      title={listTarget.title}
      onClick={() =>
        manageListsDrawerStore.open({
          target,
          title: listTarget.title,
          metaInfo: listTarget.title,
        })}
    />
  </RenderFor>
  {#if "show" in item}
    <ShareButton
      style="dropdown-item"
      title={episodeMetaInfo(item, item.show.title)}
      urlOverride={UrlBuilder.episode(item.show.slug, item.season, item.number)}
      source={{ id: "releases-menu", type: "episode" }}
    />
  {:else}
    <ShareButton
      style="dropdown-item"
      title={item.title}
      urlOverride={UrlBuilder.media(item.type, item.slug)}
      source={{ id: "releases-menu", type: item.type }}
    />
  {/if}
{/snippet}

<CalendarItem
  {item}
  {variant}
  source="releases"
  {popupActions}
/>
