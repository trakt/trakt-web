<script lang="ts">
  import RatingIcon from "$lib/components/icons/RatingIcon.svelte";
  import Popover from "$lib/components/popover/Popover.svelte";
  import Tooltip from "$lib/components/tooltip/Tooltip.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import UserRating from "$lib/sections/components/UserRating.svelte";
  import type { RateNowProps } from "$lib/sections/summary/components/rating/models/RateNowProps";
  import RateNow from "$lib/sections/summary/components/rating/RateNow.svelte";
  import { useRatings } from "$lib/sections/summary/components/rating/useRatings";

  type RateActionProps = {
    target: RateNowProps;
    title?: string;
    style?: "cover" | "summary" | "row";
  };

  const { target, title, style = "cover" }: RateActionProps = $props();

  let requestedOpen = $state(false);
  let ratingAtOpen = $state<number | undefined>(undefined);

  const { current } = $derived(
    useRatings({ type: target.type, id: target.media.id }),
  );

  const rating = $derived($current?.rating);

  const isOpen = $derived(requestedOpen && rating === ratingAtOpen);

  const onOpenChange = (open: boolean) => {
    requestedOpen = open;
    ratingAtOpen = open ? rating : undefined;
  };

  const label = $derived.by(() => {
    if (!title) {
      return rating
        ? m.button_label_change_rating_untitled()
        : m.button_label_rate_untitled();
    }

    return rating
      ? m.button_label_change_rating({ title })
      : m.button_label_rate({ title });
  });
</script>

{#snippet rateContent()}
  <RateNow {...target} variant="allow" />
{/snippet}

<div class="trakt-rate-action-root" data-style={style}>
  <Tooltip content={label} variant="compact">
    <Popover content={rateContent} {label} open={isOpen} {onOpenChange}>
      <span class="trakt-rate-action" class:is-rated={Boolean(rating)}>
        {#if rating}
          <UserRating {rating} />
        {:else}
          <RatingIcon style="unrated" variant="user" />
        {/if}
      </span>
    </Popover>
  </Tooltip>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-rate-action-root {
    display: flex;
    align-items: center;

    &[data-style="summary"] {
      margin: var(--ni-neg-6);
    }
  }

  @include icon-button-box(".trakt-rate-action");
  @include icon-button-ghost(".trakt-rate-action", scale(0.92));

  .trakt-rate-action-root[data-style="row"] {
    justify-content: center;
    width: var(--ni-64);

    .trakt-rate-action {
      position: relative;
      width: var(--ni-36);
      height: var(--ni-36);
    }

    .trakt-rate-action.trakt-rate-action :global(svg) {
      width: var(--ni-20);
      height: var(--ni-20);
    }

    .trakt-rate-action :global(.trakt-user-rating) {
      gap: 0;
    }

    .trakt-rate-action :global(.trakt-user-rating span) {
      position: absolute;
      inset-inline-end: calc(100% - 6 * var(--ni-1));

      font-size: var(--font-size-text-small);
      font-weight: var(--font-weight-bold, 600);
      font-variant-numeric: tabular-nums;
    }
  }

  .trakt-rate-action {
    display: flex;
    align-items: center;
    justify-content: center;

    min-width: var(--ni-32);
    min-height: var(--ni-32);

    color: var(--color-foreground);

    :global(svg) {
      filter: drop-shadow(
        var(--ni-2) var(--ni-2) var(--ni-2)
          color-mix(in srgb, var(--color-shadow) 25%, transparent)
      );
    }

    &:not(.is-rated) :global(svg) {
      width: var(--ni-16);
      height: var(--ni-16);
    }
  }
</style>
