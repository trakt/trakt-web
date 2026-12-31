<script lang="ts">
  import { canDealTonight } from "./canDealTonight.ts";
  import type { TonightDealProps } from "./TonightDealProps.ts";
  import TonightHand from "./_internal/TonightHand.svelte";
  import { tonightDeal } from "./tonightDeal.ts";

  const { type, fallback }: TonightDealProps = $props();

  let isDealing = $state(
    canDealTonight({ savedAt: tonightDeal.value, now: Date.now() }),
  );
</script>

{#if isDealing}
  <TonightHand {type} onempty={() => (isDealing = false)} />
{:else}
  {@render fallback()}
{/if}
