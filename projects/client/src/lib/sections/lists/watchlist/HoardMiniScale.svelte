<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import HoardTierTag from "./HoardTierTag.svelte";
  import type { HoardTier } from "./_internal/toHoardTier.ts";
  import { toHoardTierName } from "./_internal/toHoardTierName.ts";

  const {
    tier,
    target,
    progress,
    showTarget = true,
    short = false,
  }: {
    tier: HoardTier;
    target: HoardTier | "empty" | null;
    progress: number | null;
    showTarget?: boolean;
    short?: boolean;
  } = $props();

  const targetName = $derived(
    target == null || target === "empty"
      ? m.text_hoard_empty()
      : toHoardTierName(target),
  );
</script>

{#if progress == null || target == null}
  <HoardTierTag {tier} size="small" {short} />
{:else}
  <div class="trakt-hoard-mini-scale" class:has-target={showTarget}>
    <HoardTierTag {tier} size="small" {short} />
    <div
      class="mini-scale-track"
      role="progressbar"
      aria-label={m.label_hoard_level_down({ tier: targetName })}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
      style:--hoard-progress={progress}
    >
      <span class="mini-scale-fill"></span>
    </div>
    {#if showTarget}
      <HoardTierTag tier={target} size="small" />
    {/if}
  </div>
{/if}

<style lang="scss">
  .trakt-hoard-mini-scale {
    display: inline-flex;
    align-items: center;
    gap: var(--ni-6);

    padding: var(--ni-2);
    padding-inline-end: var(--ni-6);

    border-radius: var(--border-radius-pill);
    background: color-mix(in srgb, var(--color-foreground) 6%, transparent);
    box-shadow: inset 0 0 0 var(--ni-1)
      color-mix(in srgb, var(--color-foreground) 10%, transparent);

    &.has-target {
      padding-inline-end: var(--ni-2);
    }
  }

  .mini-scale-track {
    position: relative;
    overflow: hidden;
    flex-shrink: 0;

    width: var(--ni-44);
    height: var(--ni-4);

    border-radius: var(--border-radius-pill);
    background: color-mix(in srgb, var(--color-foreground) 14%, transparent);
  }

  .mini-scale-fill {
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;

    width: calc(var(--hoard-progress) * 100%);

    border-radius: inherit;
    background: var(--color-text-primary);
  }
</style>
