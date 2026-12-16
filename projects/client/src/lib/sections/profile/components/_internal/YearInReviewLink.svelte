<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import CaretRightIcon from "$lib/components/icons/CaretRightIcon.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import { useUser } from "$lib/features/auth/stores/useUser";
  import * as m from "$lib/features/i18n/messages.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";

  const { year, source }: { year: number; source: string } = $props();

  const { user } = useUser();
  const href = $derived(UrlBuilder.users($user.slug).yearToDate(year));
  const target = $derived(UrlBuilder.users("me").yearToDate(year));
  const { track } = useTrack(AnalyticsEvent.Link);
</script>

<div class="trakt-year-in-review-link">
  <Button
    {href}
    onclick={() => track({ source, target })}
    label={m.button_label_year_in_review({ year: `${year}` })}
    size="small"
  >
    <p class="capitalize">
      {m.button_text_year_in_review({ year: `${year}` })}
    </p>
    {#snippet icon()}<CaretRightIcon />{/snippet}
  </Button>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-year-in-review-link {
    display: flex;

    :global(svg) {
      width: var(--ni-18);
      height: var(--ni-18);
    }

    @include card-outline-button(".trakt-button-link");
  }
</style>
