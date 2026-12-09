<script lang="ts">
  import InsightSignalGlyph from "../../media/header/_internal/InsightSignalGlyph.svelte";
  import InsightsStepScale from "./InsightsStepScale.svelte";
  import type { InsightsTabHeaderData } from "./InsightsTabHeaderData.ts";

  /*
    The top of every Insights drawer tab, in the summary column's language:
    the same segmented ring at 64px, the title in the signal's colour with a
    quiet line under it, the step scale, then a hairline and a caps label
    that names what the body below is about.
  */
  const { header }: { header: InsightsTabHeaderData } = $props();

  const { signal } = $derived(header);

  const ringSize = 64;
</script>

<div
  class="trakt-insights-tab-header"
  style:--signal-color={signal.color}
>
  <div class="header-lead">
    <InsightSignalGlyph
      {signal}
      size={ringSize}
      gap={6}
      iconSize={22}
      showAvatar
    />
    <div class="header-text">
      <h2 class="header-title">{signal.title}</h2>
      {#if header.subline}
        <p class="header-subline">{header.subline}</p>
      {/if}
    </div>
  </div>

  <div class="header-scale">
    <InsightsStepScale
      steps={header.steps}
      current={header.current}
      color={signal.color}
      label={header.scaleLabel}
    />
  </div>

  <hr class="header-rule" />
  <h3 class="header-section">{header.sectionLabel}</h3>
</div>

<style>
  .trakt-insights-tab-header {
    display: flex;
    flex-direction: column;
  }

  .header-lead {
    display: flex;
    align-items: center;
    gap: var(--ni-16);
  }

  /*
    Always the title plus two lines, whatever the tab says: a one-line
    sub-line (Sentiment) and a two-line one (Match, Reality check) stand
    the same height, so switching tabs moves nothing.
  */
  .header-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: calc(var(--ni-30) + 2 * var(--ni-20));
  }

  .header-title {
    margin: 0;
    font-size: 1.625rem;
    font-weight: 800;
    line-height: var(--ni-30);
    letter-spacing: -0.02em;
    color: var(--signal-color);
  }

  :global([data-theme="light"]) .header-title {
    color: color-mix(in oklab, var(--signal-color) 40%, var(--color-foreground));
  }

  .header-subline {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    overflow: hidden;

    margin: 0;
    font-size: var(--font-size-text);
    line-height: var(--ni-20);
    color: var(--color-text-secondary);
  }

  .header-scale {
    margin-top: var(--ni-20);
  }

  .header-rule {
    width: 100%;
    height: 0;
    margin: var(--ni-28) 0 0;
    border: 0;
    border-top: 1px solid color-mix(in srgb, var(--color-foreground) 6%, transparent);
  }

  .header-section {
    margin: var(--ni-22) 0 0;
    font-size: var(--ni-11);
    font-weight: 700;
    line-height: var(--ni-14);
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-text-quiet);
  }
</style>
