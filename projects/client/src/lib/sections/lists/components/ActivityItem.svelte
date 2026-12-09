<script lang="ts">
  import type { Snippet } from "svelte";
  import EpisodeItem from "./EpisodeItem.svelte";
  import MediaItem from "./MediaItem.svelte";
  import { toDatedMovieSubtitle } from "./_internal/toDatedMovieSubtitle.ts";
  import type { ActivityItemProps } from "./_internal/ActivityItemProps";

  const {
    activity,
    activityAt,
    badge,
    popupActions,
    source,
    action,
    activityType,
    activityTag,
    style,
    subtitleFormat = "default",
  }: ActivityItemProps & {
    action?: Snippet;
  } = $props();
</script>

{#if activity.type === "episode"}
  <EpisodeItem
    episode={activity.episode}
    media={activity.show}
    variant="activity"
    date={activityAt}
    {badge}
    {popupActions}
    {source}
    {action}
    {activityType}
    {activityTag}
    {style}
    {subtitleFormat}
  />
{/if}

{#if activity.type === "movie"}
  <MediaItem
    media={activity.movie}
    type="movie"
    variant="activity"
    date={activityAt}
    {badge}
    {popupActions}
    {source}
    {action}
    {activityType}
    {activityTag}
    {style}
    subtitle={subtitleFormat === "dots"
      ? toDatedMovieSubtitle(activity.movie)
      : undefined}
  />
{/if}
