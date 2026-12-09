<script lang="ts">
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag";
  import RenderForFeature from "$lib/guards/RenderForFeature.svelte";
  import type { ListTarget } from "$lib/models/ListTarget";
  import type { MediaStoreProps } from "$lib/models/MediaStoreProps";
  import ListAction from "$lib/sections/components/lists-drawer/ListAction.svelte";
  import { manageListsDrawerStore } from "$lib/sections/components/lists-drawer/manageListsDrawerStore";
  import WatchlistAction from "$lib/sections/media-actions/watchlist/WatchlistAction.svelte";
  import ShareAction from "./ShareAction.svelte";
  import type { ShareTarget } from "./ShareTarget";

  type CoreMenuActionsProps = {
    title: string;
    source: string;
    shareTarget: ShareTarget;
    listTarget?: ListTarget;
    watchlistTarget?: MediaStoreProps;
    metaInfo?: string;
  };

  const {
    title,
    source,
    shareTarget,
    listTarget,
    watchlistTarget,
    metaInfo,
  }: CoreMenuActionsProps = $props();
</script>

<RenderForFeature flag={FeatureFlag.ShareEverywhere} audience="director">
  {#snippet enabled()}
    {#if watchlistTarget}
      <WatchlistAction style="dropdown-item" {title} {...watchlistTarget} />
    {/if}

    {#if listTarget}
      <ListAction
        style="dropdown-item"
        target={listTarget}
        {title}
        onClick={() =>
          manageListsDrawerStore.open({ target: listTarget, title, metaInfo })}
      />
    {/if}
  {/snippet}
</RenderForFeature>

<ShareAction target={shareTarget} {title} {source} />
