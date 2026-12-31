<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import { getLocale, languageTag } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import RateNow from "$lib/sections/summary/components/rating/RateNow.svelte";
  import { toHumanDay } from "$lib/utils/formatting/date/toHumanDay.ts";
  import { toUserRating } from "$lib/utils/formatting/number/toUserRating.ts";
  import DelightCard from "../DelightCard.svelte";
  import type { Rewatch } from "../models/Rewatch.ts";
  import { staggerStars } from "../staggerStars.ts";

  const { rewatch, onclose }: { rewatch: Rewatch; onclose: () => void } =
    $props();

  const { track } = useTrack(AnalyticsEvent.DelightFollowUp);

  const rating = $derived(
    rewatch.rating === null
      ? null
      : toUserRating(rewatch.rating, languageTag()),
  );

  const target = $derived(
    rewatch.watch.type === "movie"
      ? { type: "movie" as const, media: { id: rewatch.watch.media.id } }
      : rewatch.watch,
  );
</script>

{#snippet confirmAction(close: () => void)}
  {#if rating !== null}
    <Button
      size="small"
      variant="primary"
      color="purple"
      style="flat"
      label={m.button_text_delight_still_rated({ rating })}
      onclick={() => {
        track({ moment: "rewatch", action: "still-agree" });
        close();
      }}
    >
      {m.button_text_delight_still_rated({ rating })}
    </Button>
  {/if}
{/snippet}

<DelightCard {onclose} actions={confirmAction}>
  <p class="bold ellipsis">
    {rating === null
      ? m.text_delight_rewatch_unrated()
      : m.text_delight_rewatch_rated({ rating })}
  </p>
  {#if rewatch.firstWatchedAt}
    <p class="secondary small">
      {m.text_delight_first_watched({
        date: toHumanDay({
          date: rewatch.firstWatchedAt,
          locale: getLocale(),
        }),
      })}
    </p>
  {/if}
  <div
    class="then-and-now-stars"
    {@attach staggerStars({ from: 0.9, delay: 160, gap: 45, spring: "snappy" })}
  >
    <RateNow
      {...target}
      variant="allow"
      source="delight-rewatch"
      onclick={() => track({ moment: "rewatch", action: "rate" })}
    />
  </div>
</DelightCard>

<style>
  .then-and-now-stars :global(.trakt-rate-now) {
    justify-content: flex-start;
  }
</style>
