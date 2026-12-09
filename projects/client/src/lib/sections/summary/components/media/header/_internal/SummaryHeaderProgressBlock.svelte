<script lang="ts">
  import type { EpisodeProgressEntry } from "$lib/requests/models/EpisodeProgressEntry";
  import { toRecapStanding } from "../../../header-kit/toRecapStanding.ts";
  import SummaryHeaderUpNext from "./SummaryHeaderUpNext.svelte";

  /*
    The Progress section on phones and tablets: where the viewer stands as a
    chip and the time left, then the desktop column's own body. No episode
    bar - a season can run past 30 episodes, and the chip already says it.
  */
  const {
    progress,
    show,
  }: {
    progress: EpisodeProgressEntry;
    show: { id: number; title: string; slug: string };
  } = $props();

  const standing = $derived(toRecapStanding(progress));
</script>

<div class="trakt-progress-block">
  <div class="progress-meta">
    <span class="progress-chip" data-tone={standing.tone}>{standing.label}</span>
    {#if standing.timeLeft}
      <span class="progress-time">{standing.timeLeft}</span>
    {/if}
  </div>

  <SummaryHeaderUpNext {progress} {show} compact />
</div>

<style lang="scss">
  .trakt-progress-block {
    display: flex;
    flex-direction: column;
    gap: var(--ni-12);

    width: 100%;
    min-width: 0;
  }

  .progress-meta {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-width: 0;
  }

  /* Sized on the spans: the global sheet sets every bare span to 14px. */
  .progress-chip {
    --chip-color: var(--orange-200);

    display: inline-flex;
    align-items: center;
    flex: none;

    height: var(--ni-18);
    padding-inline: var(--ni-8);
    border-radius: 5px;

    font-size: var(--ni-10);
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    white-space: nowrap;

    color: var(--chip-color);
    background-color: color-mix(in srgb, var(--chip-color) 14%, transparent);

    &[data-tone="caught-up"] {
      --chip-color: var(--green-400);
    }

    &[data-tone="neutral"] {
      --chip-color: var(--shade-400);
    }
  }

  .progress-time {
    font-size: var(--ni-12);
    color: var(--shade-400);
    white-space: nowrap;
  }
</style>
