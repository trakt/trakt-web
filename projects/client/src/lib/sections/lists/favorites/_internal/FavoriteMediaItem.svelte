<script lang="ts">
  import type { DiscoverMode } from "$lib/features/filters/models/DiscoverMode";
  import type { FavoritedEntry } from "$lib/requests/models/FavoritedEntry";
  import FavoriteAction from "$lib/sections/media-actions/favorite/FavoriteAction.svelte";
  import CoreMenuActions from "$lib/sections/media-actions/share/CoreMenuActions.svelte";
  import MarkAsWatchedAction from "$lib/sections/media-actions/mark-as-watched/MarkAsWatchedAction.svelte";
  import type { Snippet } from "svelte";
  import DefaultMediaItem from "../../components/DefaultMediaItem.svelte";

  const {
    media,
    mode,
    isActionable,
    style = "cover",
    sortTag,
  }: {
    media: FavoritedEntry;
    mode: DiscoverMode;
    isActionable: boolean;
    style?: "summary" | "cover";
    sortTag?: Snippet;
  } = $props();
</script>

{#snippet popupActions()}
  <MarkAsWatchedAction
    style="dropdown-item"
    title={media.item.title}
    type={media.item.type}
    media={media.item}
  />
  <CoreMenuActions
    title={media.item.title}
    source="favorites-menu"
    watchlistTarget={{ type: media.item.type, media: media.item }}
    listTarget={{ type: media.item.type, media: media.item }}
    shareTarget={{ type: media.item.type, slug: media.item.slug }}
  />
  <FavoriteAction
    style="dropdown-item"
    title={media.item.title}
    type={media.item.type}
    id={media.item.id}
  />
{/snippet}

<DefaultMediaItem
  {style}
  type={media.item.type}
  media={media.item}
  source="favorites"
  mode={mode === "media" ? "mixed" : "standalone"}
  popupActions={isActionable ? popupActions : undefined}
  {sortTag}
/>
