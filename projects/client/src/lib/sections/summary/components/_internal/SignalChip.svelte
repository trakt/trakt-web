<script lang="ts">
  import InsightSignalGlyph from "../media/header/_internal/InsightSignalGlyph.svelte";
  import type { InsightRingSignal } from "../media/header/_internal/InsightRingSignal.ts";

  const { signal, label }: { signal: InsightRingSignal; label: string } =
    $props();
</script>

<span class="trakt-signal-chip" style:--signal-color={signal.color}>
  <InsightSignalGlyph {signal} size={16} gap={8} hasCenter={false} />
  <span class="chip-label ellipsis">{label}</span>
</span>

<style>
  .trakt-signal-chip {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    gap: var(--ni-8);

    block-size: var(--ni-28);
    padding-inline: var(--ni-12);

    border-radius: var(--border-radius-pill);
    background: color-mix(in srgb, var(--color-foreground) 6%, transparent);
  }

  .chip-label {
    font-size: 0.8125rem;
    font-weight: 700;
    line-height: 1;
    color: var(--signal-color);
  }

  :global([data-theme="light"]) .chip-label {
    color: color-mix(in oklab, var(--signal-color) 40%, var(--color-foreground));
  }
</style>
