<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import RateNow from "$lib/sections/summary/components/rating/RateNow.svelte";
  import QuietToasts from "$lib/sections/toast/QuietToasts.svelte";
  import { time } from "$lib/utils/timing/time.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import DelightCard from "./DelightCard.svelte";
  import type { SeasonPrompt } from "./models/SeasonPrompt.ts";
  import { staggerStars } from "./staggerStars.ts";

  const CARD_DURATION = time.seconds(15);

  type SeasonRateCardProps = {
    prompt: SeasonPrompt;
    onclose: () => void;
  };

  const { prompt, onclose }: SeasonRateCardProps = $props();

  const { track } = useTrack(AnalyticsEvent.DelightFollowUp);

  const season = $derived(prompt.season);
</script>

<QuietToasts />

{#snippet nextSeasonAction(close: () => void)}
  {#if prompt.nextSeason}
    <Button
      size="small"
      variant="primary"
      color="purple"
      style="flat"
      href={UrlBuilder.episodeDrawer(
        prompt.show.slug,
        prompt.nextSeason.number,
        1,
      )}
      label={m.button_text_delight_start_season({
        number: prompt.nextSeason.number,
      })}
      onclick={() => {
        track({ moment: "season", action: "start-next" });
        close();
      }}
    >
      {m.button_text_delight_start_season({ number: prompt.nextSeason.number })}
    </Button>
  {/if}
{/snippet}

<DelightCard
  {onclose}
  spring="snappy"
  durationMs={CARD_DURATION}
  isStill={prompt.isQuiet}
  actions={nextSeasonAction}
>
  <p class="bold ellipsis">
    {m.text_delight_season_question({ number: season.number })}
  </p>
  <div
    class="season-rate-stars"
    {@attach prompt.isQuiet
      ? undefined
      : staggerStars({ from: 0.6, delay: 90, gap: 40, spring: "bouncy" })}
  >
    <RateNow
      type="season"
      media={season}
      show={prompt.show}
      variant="allow"
      source="delight-season"
      onclick={() => track({ moment: "season", action: "rate" })}
    />
  </div>
</DelightCard>

<style>
  .season-rate-stars :global(.trakt-rate-now) {
    justify-content: flex-start;
  }
</style>
