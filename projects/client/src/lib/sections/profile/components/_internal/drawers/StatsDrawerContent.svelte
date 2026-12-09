<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import UpsellCta from "$lib/features/upsell/UpsellCta.svelte";
  import type { StatsDrawerContentProps } from "./StatsDrawerContentProps.ts";

  const {
    children,
    hasLockedStats,
    isLoading,
    upsellSource,
    links,
  }: StatsDrawerContentProps = $props();
</script>

<div class="trakt-stats-drawer-content">
  <div class="stats-drawer-bento">
    {@render children()}
  </div>

  {#if !isLoading && hasLockedStats}
    <UpsellCta source={upsellSource}>
      {m.text_vip_upsell_more_stats()}
    </UpsellCta>
  {/if}

  <div class="stats-drawer-review-links">
    {@render links()}
  </div>
</div>

<style lang="scss">
  .trakt-stats-drawer-content {
    display: flex;
    flex-direction: column;
    gap: var(--gap-l);
  }

  // Tiles of two sizes on a two-column grid: the headline tiles span both
  // columns, the rest pair up.
  .stats-drawer-bento {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--ni-8);
  }

  .stats-drawer-review-links {
    position: relative;

    display: flex;
    flex-direction: column;
    gap: var(--gap-s);

    padding-block-start: var(--gap-l);

    &::before {
      content: "";

      position: absolute;
      inset-block-start: 0;
      inset-inline: 0;

      height: var(--ni-2);

      background: radial-gradient(
        60% 100% at 50% 50%,
        color-mix(in srgb, var(--color-foreground) 20%, transparent),
        transparent 70%
      );
    }
  }
</style>
