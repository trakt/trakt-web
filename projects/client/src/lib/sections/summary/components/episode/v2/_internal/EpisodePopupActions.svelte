<script lang="ts">
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import type { ListTarget } from "$lib/models/ListTarget";
  import type { EpisodeEntry } from "$lib/requests/models/EpisodeEntry";
  import type { ShowEntry } from "$lib/requests/models/ShowEntry";
  import ModerateAction from "$lib/sections/components/admin/ModerateAction.svelte";
  import ListAction from "$lib/sections/components/lists-drawer/ListAction.svelte";
  import { manageListsDrawerStore } from "$lib/sections/components/lists-drawer/manageListsDrawerStore";
  import SetCoverImageAction from "$lib/sections/media-actions/cover-image/SetCoverImageAction.svelte";
  import MarkAsWatchedAction from "$lib/sections/media-actions/mark-as-watched/MarkAsWatchedAction.svelte";
  import { useIsWatched } from "$lib/sections/media-actions/mark-as-watched/useIsWatched";
  import HistoryButton from "$lib/sections/summary/components/history/HistoryButton.svelte";
  import { episodeMetaInfo } from "$lib/utils/intl/episodeMetaInfo";
  import EpisodeShareButton from "./EpisodeShareButton.svelte";

  const {
    episode,
    show,
    title,
    showTitle,
    onHistoryOpen,
  }: {
    episode: EpisodeEntry;
    show: ShowEntry;
    title: string;
    showTitle: string;
    onHistoryOpen?: () => void;
  } = $props();

  const { isWatched } = $derived(
    useIsWatched({ media: episode, show, type: "episode" }),
  );

  const target = $derived<ListTarget>({ type: "episode", media: episode });
  const metaInfo = $derived(episodeMetaInfo(episode, showTitle));
</script>

{#if $isWatched}
  <MarkAsWatchedAction
    style="dropdown-item"
    type="episode"
    media={episode}
    mode="ask"
    {title}
    {show}
  />
{/if}

<ListAction
  style="dropdown-item"
  {target}
  {title}
  onClick={() => manageListsDrawerStore.open({ target, title, metaInfo })}
  variant="primary"
/>

<RenderFor audience="all" device={["tablet-lg", "desktop"]}>
  <EpisodeShareButton {title} style="dropdown-item" />
</RenderFor>

<SetCoverImageAction
  style="dropdown-item"
  type="episode"
  id={episode.id}
  coverUrl={episode.cover.url}
  {title}
/>

<HistoryButton onclick={onHistoryOpen} />

<ModerateAction />
