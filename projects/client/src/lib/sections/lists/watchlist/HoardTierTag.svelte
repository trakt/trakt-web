<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import type { HoardTier } from "./_internal/toHoardTier.ts";
  import { toHoardTierName } from "./_internal/toHoardTierName.ts";

  const {
    tier,
    size = "default",
    short = false,
  }: {
    tier: HoardTier | "empty";
    size?: "default" | "small";
    short?: boolean;
  } = $props();

  const name = $derived(
    tier === "empty" ? m.text_hoard_empty() : toHoardTierName(tier, short),
  );
</script>

<span class="trakt-hoard-tier-tag" data-tier={tier} data-size={size}>
  {name}
</span>

<style lang="scss">
  .trakt-hoard-tier-tag {
    --hoard-accent: var(--blue-400);

    flex-shrink: 0;
    display: inline-flex;
    align-items: center;

    padding: var(--ni-2) var(--ni-8);

    border-radius: var(--border-radius-pill);
    background: var(--hoard-accent);
    color: var(--shade-940);

    font-size: var(--font-size-tag);
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    white-space: nowrap;

    &[data-tier="cozy"] {
      --hoard-accent: var(--green-400);
    }

    &[data-tier="marathoner"] {
      --hoard-accent: var(--yellow-400);
    }

    &[data-tier="sabbatical"] {
      --hoard-accent: var(--orange-400);
    }

    &[data-tier="legendary"] {
      --hoard-accent: var(--red-400);
    }

    &[data-tier="empty"] {
      --hoard-accent: var(--shade-300);
    }

    &[data-size="small"] {
      padding: var(--ni-1) var(--ni-6);
      letter-spacing: 0.05em;
    }
  }
</style>
