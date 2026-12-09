<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import type { InsightsTab } from "../../../sentiment/models/InsightsTab.ts";
  import type { InsightSignal } from "./InsightSignal.ts";
  import InsightSignalGlyph from "./InsightSignalGlyph.svelte";

  /*
    The phone's Insights: one slim entry per available signal - a small ring,
    its verdict in caps and where it comes from - split by hairlines, each
    opening its own tab of the Insights drawer. A title that is not out yet
    has only its forecast match: that entry, then the reason it was called
    and what arrives after release.
  */
  const {
    signals,
    reason = null,
    isUpcoming = false,
    buildTabLink,
  }: {
    signals: ReadonlyArray<InsightSignal>;
    reason?: string | null;
    isUpcoming?: boolean;
    buildTabLink: (tab: InsightsTab) => string;
  } = $props();

  const SOURCES: Record<InsightSignal["key"], () => string> = {
    match: m.text_insight_source_match,
    sentiment: m.text_insight_source_sentiment,
    reality: m.text_insight_source_reality,
  };

  const toSource = (signal: InsightSignal) =>
    isUpcoming && signal.key === "match"
      ? m.text_insight_source_potential()
      : SOURCES[signal.key]();
</script>

<!-- The drawer links are built from the page URL, so they are already resolved. -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->
<div class="trakt-insight-row" data-upcoming={isUpcoming || undefined}>
  <div class="insight-entries" style:--entry-count={signals.length}>
    {#each signals as signal (signal.key)}
      <a
        class="insight-entry"
        href={buildTabLink(signal.tab)}
        aria-label={signal.label}
        data-signal={signal.key}
        data-sveltekit-noscroll
        data-sveltekit-replacestate
        data-sveltekit-keepfocus
        style:--signal-color={signal.color}
      >
        <InsightSignalGlyph {signal} size={30} />
        <span class="entry-text">
          <span class="entry-caption">{signal.title}</span>
          <span class="entry-source">{toSource(signal)}</span>
        </span>
      </a>
    {/each}
  </div>

  {#if isUpcoming}
    <div class="insight-outlook">
      {#if reason}
        <span class="outlook-reason" dir="auto">{reason}</span>
      {/if}
      <span class="outlook-note">{m.text_insight_arrives_after_release()}</span>
    </div>
  {/if}
</div>
<!-- eslint-enable svelte/no-navigation-without-resolve -->

<style lang="scss">
  .trakt-insight-row {
    --insight-rule: var(--ni-1) solid
      color-mix(in srgb, var(--color-foreground) 10%, transparent);

    display: flex;
    align-items: center;

    width: 100%;
  }

  .insight-entries {
    display: grid;
    flex: 1;
    grid-template-columns: repeat(var(--entry-count, 1), minmax(0, 1fr));
  }

  /* Upcoming: the one entry hugs its content and the outlook takes the rest. */
  [data-upcoming] .insight-entries {
    flex: none;
  }

  .insight-outlook {
    display: flex;
    flex: 1;
    flex-direction: column;
    justify-content: center;
    gap: var(--ni-2);

    min-width: 0;
    min-height: var(--ni-44);
    padding-inline-start: var(--ni-12);
    border-inline-start: var(--insight-rule);
  }

  .outlook-reason,
  .outlook-note {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .outlook-reason {
    font-size: var(--ni-14);
    font-weight: 700;
    line-height: var(--ni-18);
    color: var(--color-text-primary);
  }

  .outlook-note {
    font-size: var(--ni-11);
    line-height: var(--ni-14);
    color: var(--shade-500);
  }

  .insight-entry {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--ni-8);

    min-width: 0;
    height: var(--ni-44);
    padding-inline: var(--ni-4);

    color: var(--color-text-primary);
    text-decoration: none;

    & + & {
      border-inline-start: var(--insight-rule);
    }

    :global(.trakt-insight-signal-glyph) {
      flex: none;
    }
  }

  .entry-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  /* Sized on the spans: the global sheet sets every bare span to 14px. */
  .entry-caption,
  .entry-source {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .entry-caption {
    font-size: var(--ni-10);
    font-weight: 800;
    line-height: var(--ni-14);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--signal-color);
  }

  :global([data-theme="light"]) .entry-caption {
    color: color-mix(in oklab, var(--signal-color) 40%, var(--color-foreground));
  }

  .entry-source {
    font-size: var(--ni-11);
    line-height: var(--ni-14);
    color: var(--shade-400);
  }
</style>
