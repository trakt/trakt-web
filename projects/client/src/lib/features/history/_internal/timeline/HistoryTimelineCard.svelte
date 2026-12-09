<script lang="ts">
  import RecentlyWatchedItem from "$lib/sections/lists/history/RecentlyWatchedItem.svelte";
  import type { HistoryEntry } from "$lib/sections/lists/stores/models/HistoryEntry.ts";
  import type { HistoryLivePlay } from "../models/HistoryLivePlay.ts";
  import { popupMenuHeadingContextAccessors } from "$lib/components/buttons/popup/popupMenuHeadingContextAccessors.ts";
  import HistoryPlayMenuHeading from "../menu/HistoryPlayMenuHeading.svelte";
  import HistoryPlayMenuHost from "../menu/HistoryPlayMenuHost.svelte";
  import HistoryCardFrame from "./HistoryCardFrame.svelte";
  import HistoryLiveProgress from "./HistoryLiveProgress.svelte";
  import HistoryLiveRemaining from "./HistoryLiveRemaining.svelte";
  import HistoryLiveTag from "./HistoryLiveTag.svelte";
  import WatchTimeTag from "./WatchTimeTag.svelte";

  const {
    entry,
    style,
    live,
  }: {
    entry: HistoryEntry;
    style: "summary" | "cover";
    live?: HistoryLivePlay;
  } = $props();

  popupMenuHeadingContextAccessors.set(menuHeading);
</script>

{#snippet menuHeading()}
  <HistoryPlayMenuHeading entries={[entry]} />
{/snippet}

{#snippet timeTag()}
  <WatchTimeTag date={entry.watchedAt} />
{/snippet}

{#snippet liveTag()}
  <HistoryLiveTag />
{/snippet}

{#snippet playMenu()}
  <HistoryPlayMenuHost entries={[entry]} isLive={!!live} />
{/snippet}

{#snippet remaining()}
  {#if live}
    <HistoryLiveRemaining {live} />
  {/if}
{/snippet}

<HistoryCardFrame isLive={!!live}>
  {#if live}
    <RecentlyWatchedItem
      media={entry}
      {style}
      isActionable
      isLive
      activityTag={liveTag}
      trailing={remaining}
      popupActionsOverride={playMenu}
      subtitleFormat="dots"
    />
    <HistoryLiveProgress {live} />
  {:else}
    <RecentlyWatchedItem
      media={entry}
      {style}
      isActionable
      activityTag={timeTag}
      subtitleFormat="dots"
      popupActionsOverride={playMenu}
    />
  {/if}
</HistoryCardFrame>
