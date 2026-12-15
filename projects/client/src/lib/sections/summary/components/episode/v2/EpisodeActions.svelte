<script lang="ts">
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import type { EpisodeEntry } from "$lib/requests/models/EpisodeEntry";
  import type { ShowEntry } from "$lib/requests/models/ShowEntry";
  import TrackAction from "$lib/sections/media-actions/mark-as-watched/TrackAction.svelte";
  import { episodeMetaInfo } from "$lib/utils/intl/episodeMetaInfo";
  import SummaryActionsBar from "../../_internal/SummaryActionsBar.svelte";
  import EpisodePopupActions from "./_internal/EpisodePopupActions.svelte";
  import EpisodeShareButton from "./_internal/EpisodeShareButton.svelte";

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
</script>

{#snippet popupActions()}
  <EpisodePopupActions {episode} {show} {title} {showTitle} {onHistoryOpen} />
{/snippet}

<SummaryActionsBar
  popup={{
    title,
    actions: popupActions,
    metaInfo: episodeMetaInfo(episode, showTitle),
  }}
>
  <TrackAction {title} type="episode" media={episode} {show} />
  <RenderFor audience="all" device={["mobile", "tablet-sm"]}>
    <EpisodeShareButton {title} iconSize="small" />
  </RenderFor>
</SummaryActionsBar>
