<script lang="ts">
  import { fromRune } from "$lib/utils/store/fromRune.svelte.ts";
  import { filter } from "rxjs";
  import LoreDrawer from "./_internal/LoreDrawer.svelte";
  import type { LoreDrawerHostProps } from "./LoreDrawerHostProps.ts";
  import { useLore } from "./useLore.ts";

  const {
    media,
    seasons = [],
    realityCheck,
    onClose,
    fallback,
  }: LoreDrawerHostProps = $props();

  const { lore, isVip } = useLore(
    fromRune(() => ({ slug: media.slug, type: media.type })),
  );

  const lastKnownLore = lore.pipe(filter((value) => value !== undefined));
</script>

{#if $lastKnownLore === null}
  {@render fallback()}
{:else if $lastKnownLore}
  <LoreDrawer
    lore={$lastKnownLore}
    {media}
    {seasons}
    {realityCheck}
    isVip={$isVip}
    {onClose}
  />
{/if}
