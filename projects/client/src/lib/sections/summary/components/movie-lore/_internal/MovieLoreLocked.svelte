<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import UpsellCta from "$lib/features/upsell/UpsellCta.svelte";
  import type { MediaType } from "$lib/requests/models/MediaType.ts";
  import type { MovieLore } from "$lib/requests/models/MovieLore.ts";
  import LockedTimelinePreview from "../../_internal/LockedTimelinePreview.svelte";
  import { toLoreCopy } from "../toLoreCopy.ts";
  import { toLockedTease } from "./toLockedTease.ts";

  const { locked, hasEarlier, type }: {
    locked: MovieLore["locked"];
    hasEarlier: boolean;
    type: MediaType;
  } = $props();

  const tease = $derived(locked ? toLockedTease(locked) : "");
  const copy = $derived(toLoreCopy(type));
</script>

<div class="trakt-movie-lore-locked">
  {#if tease}
    <p class="small secondary">{tease}</p>
  {/if}

  <LockedTimelinePreview node="poster" />

  <UpsellCta source={copy.upsellSource} title={m.tab_text_movie_lore_lore()}>
    {hasEarlier ? m.text_movie_lore_upsell_with_earlier() : copy.upsell()}
  </UpsellCta>
</div>

<style lang="scss">
  .trakt-movie-lore-locked {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);
  }
</style>
