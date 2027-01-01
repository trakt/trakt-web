<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import { getLocale } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import UpsellCta from "$lib/features/upsell/UpsellCta.svelte";
  import { toHumanDay } from "$lib/utils/formatting/date/toHumanDay.ts";
  import { seasonLabel } from "$lib/utils/intl/seasonLabel.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import type { RecapPlayerEndingProps } from "./RecapPlayerEndingProps.ts";

  const { show, ending, storyOffer, onReplay }:
    RecapPlayerEndingProps = $props();

  const hasNextStep = $derived(
    ending.kind === "ready" || storyOffer?.isLocked === false,
  );
  const heading = $derived.by(() => {
    switch (ending.kind) {
      case "ready":
        return m.header_recap_ready_for({ season: seasonLabel(ending.season) });
      case "dated":
        return m.header_recap_season_starts({
          season: seasonLabel(ending.season),
          date: toHumanDay({ date: ending.date, locale: getLocale() }),
        });
      case "undated":
        return m.header_recap_caught_up();
      case "finished":
        return m.header_recap_whole_story();
    }
  });
  const note = $derived.by(() => {
    if (ending.kind === "undated") return m.text_recap_no_date();
    if (ending.kind === "finished") {
      return m.text_recap_show_over({ title: show.title });
    }
    return undefined;
  });
</script>

<h2>{heading}</h2>
{#if note}
  <p class="secondary">{note}</p>
{/if}

<div class="ending-actions">
  {#if ending.kind === "ready"}
    <Button
      label={m.button_text_recap_go_to_season({
        season: seasonLabel(ending.season),
      })}
      href={UrlBuilder.episode(show.slug, ending.season, 1)}
      style="outline"
      color="default"
      text="none"
    >
      {m.button_text_recap_go_to_season({
        season: seasonLabel(ending.season),
      })}
    </Button>
  {/if}
  {#if storyOffer && !storyOffer.isLocked}
    <Button
      label={storyOffer.label}
      style="outline"
      color="default"
      text="none"
      onclick={storyOffer.onPlay}
    >
      {storyOffer.label}
    </Button>
  {/if}
  <Button
    label={m.button_text_lore_play_again()}
    style={hasNextStep ? "ghost" : "outline"}
    size="normal"
    color="default"
    text="none"
    onclick={onReplay}
  >
    {m.button_text_lore_play_again()}
  </Button>
</div>

{#if storyOffer?.isLocked}
  <UpsellCta source="season-recap" title={storyOffer.label}>
    {m.text_recap_upsell_story()}
  </UpsellCta>
{/if}

<style>
  .ending-actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--gap-s);
  }
</style>
