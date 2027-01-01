<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import UpsellCta from "$lib/features/upsell/UpsellCta.svelte";
  import { toPluralMessage } from "$lib/utils/formatting/string/toPluralMessage.ts";
  import { toLoreCopy } from "../../movie-lore/toLoreCopy.ts";
  import LoreShowAnyway from "./LoreShowAnyway.svelte";
  import type { LoreFullStoryEndingProps } from "./LoreFullStoryEndingProps.ts";

  const {
    kind,
    media,
    hasStarted,
    lockedCount,
    onReveal,
    onReplay,
    onClose,
  }: LoreFullStoryEndingProps = $props();

  const type = $derived(media.type);
  const spoilerHeading = $derived.by(() => {
    if (type === "movie") return m.header_lore_story_begins_movie();

    return hasStarted
      ? m.header_lore_story_progress()
      : m.header_lore_story_begins_show();
  });
</script>

{#if kind === "spoiler"}
  <h2>{spoilerHeading}</h2>
  <p>
    {type === "movie"
      ? m.text_lore_story_opens_after_movie()
      : m.text_lore_story_opens_after_season()}
  </p>
  <LoreShowAnyway name={media.title} onclick={onReveal} />
{:else if kind === "vip"}
  <h2>{m.header_lore_story_goes_on()}</h2>
  <UpsellCta
    source={toLoreCopy(type).upsellSource}
    title={toPluralMessage(
      lockedCount,
      m.text_lore_more_with_vip_one,
      m.text_lore_more_with_vip_other,
    )}
  >
    {m.text_lore_story_upsell()}
  </UpsellCta>
{:else}
  <h2>{m.text_lore_the_end()}</h2>
  <p>{m.text_lore_story_end()}</p>
  <div class="ending-actions">
    <Button
      label={m.button_text_lore_back_to_list()}
      style="outline"
      color="default"
      text="none"
      onclick={onClose}
    >
      {m.button_text_lore_back_to_list()}
    </Button>
    <Button
      label={m.button_text_lore_play_again()}
      style="ghost"
      color="default"
      text="none"
      onclick={onReplay}
    >
      {m.button_text_lore_play_again()}
    </Button>
  </div>
{/if}

<style>
  .ending-actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--gap-s);
  }
</style>
