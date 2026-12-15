<script lang="ts">
  import MediaReactionsBadge from "$lib/features/media-reactions/MediaReactionsBadge.svelte";
  import type { MediaEntry } from "$lib/requests/models/MediaEntry.ts";
  import type { MediaType } from "$lib/requests/models/MediaType.ts";
  import FavoriteAction from "$lib/sections/media-actions/favorite/FavoriteAction.svelte";
  import RateNow from "../../../rating/RateNow.svelte";

  /*
    How you felt, what you scored it and whether you love it, as one row of
    answers. On a phone it is the top half of the bottom navigation; on a
    tablet, which has no bottom navigation, it floats on its own. The caller
    decides when it appears: only a watched title has anything to answer.
  */
  const {
    target,
    placement,
  }: {
    target: { type: MediaType; media: MediaEntry };
    placement: "navbar" | "floating";
  } = $props();
</script>

<div class="trakt-summary-rate-row" data-placement={placement}>
  <MediaReactionsBadge
    variant="row"
    type={target.type}
    slug={target.media.slug}
    id={target.media.id}
  />
  <div class="rate-row-stars">
    <RateNow {...target} variant="allow" showFavorite={false} />
  </div>
  <div class="rate-row-heart">
    <FavoriteAction
      style="action"
      title={target.media.title}
      type={target.type}
      id={target.media.id}
    />
  </div>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-summary-rate-row {
    --rate-row-height: calc(var(--ni-52) + var(--ni-2));
    --rate-row-surface: color-mix(
      in srgb,
      var(--color-background-navbar-base) 88%,
      transparent
    );

    display: flex;
    align-items: stretch;

    box-sizing: border-box;
    width: 100%;
    height: var(--rate-row-height);
    padding-inline: var(--ni-4);

    animation: rate-row-in 200ms ease-out both;

    /*
      Every answer grows by the same amount from its own width and centres
      in what it got, so the air between any two answers is equal however
      wide each one is, and a hairline on a cell's edge sits exactly midway.
    */
    :global(.trakt-reactions-popover-trigger),
    .rate-row-stars,
    .rate-row-heart {
      position: relative;
      flex: 1 1 auto;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .rate-row-stars::before,
    .rate-row-heart::before {
      content: "";
      position: absolute;
      inset-block: calc(50% - var(--ni-12));
      inset-inline-start: 0;
      width: var(--ni-1);
      background: color-mix(in srgb, var(--color-foreground) 12%, transparent);
    }

    /*
      Each control brings its own air: the stars none, the heart more than
      most. Evened out, so the gaps the eye sees are the gaps the row gives.
    */
    .rate-row-heart :global(.trakt-favorite-action) {
      margin-inline: calc(-1 * var(--ni-3));
    }

    .rate-row-stars {
      padding-inline: var(--ni-6);

      :global(.rating-stars-row) {
        gap: var(--ni-6);
      }

      :global(.star-item svg) {
        width: var(--ni-20);
        height: var(--ni-20);
      }
    }

    &[data-placement="floating"] {
      position: fixed;
      inset-inline: 0;
      inset-block-end: calc(var(--ni-14) + env(safe-area-inset-bottom, 0px));
      z-index: var(--layer-overlay);

      width: calc(var(--ni-340) + var(--ni-80));
      max-width: calc(100vw - var(--ni-32));
      margin-inline: auto;

      background-color: var(--rate-row-surface);
      backdrop-filter: blur(var(--ni-20));
      border-radius: var(--ni-24);
      box-shadow: inset 0 0 0 var(--ni-1)
        color-mix(in srgb, var(--color-foreground) 7%, transparent);
    }
  }

  /* The floating row covers the foot of the page: leave room to scroll past it. */
  :global(body:has(.trakt-summary-rate-row[data-placement="floating"])) {
    padding-block-end: calc(
      var(--ni-52) + var(--ni-2) + var(--ni-14) +
        env(safe-area-inset-bottom, 0px)
    );
  }

  @keyframes rate-row-in {
    from {
      opacity: 0;
      transform: translateY(var(--rate-row-height));
    }

    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .trakt-summary-rate-row {
      animation: none;
    }
  }
</style>
