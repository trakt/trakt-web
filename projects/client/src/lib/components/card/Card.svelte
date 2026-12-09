<script lang="ts">
  import { DpadNavigationType } from "$lib/features/navigation/models/DpadNavigationType";
  import { useNavigation } from "$lib/features/navigation/useNavigation";
  import { appendClassList } from "$lib/utils/actions/appendClassList";
  import { whenInViewport } from "$lib/utils/actions/whenInViewport";
  import { writable } from "$lib/utils/store/WritableSubject";
  import type { Attachment } from "svelte/attachments";
  import { dPadTrigger } from "./_internal/dPadTrigger";

  const {
    children,
    variant = "opaque",
    classList = "",
    eager = false,
    highlight = "none",
    ...attachments
  }: ChildrenProps & {
    /**
     * `transparent` lets a poster's own art be the surface; `bare` has no
     * surface at all, for text that should sit straight on the page; `quiet`
     * is a barely-there wash with a hairline, for rows of text cards.
     */
    variant?: "transparent" | "opaque" | "bare" | "quiet";
    classList?: string;
    eager?: boolean;
    highlight?: "none" | "accent";
    [key: symbol]: Attachment<HTMLElement> | Nil;
  } = $props();

  const isVisible = writable(false);
  const { navigation } = useNavigation();

  const isRendered = $derived(eager || $isVisible);
</script>

<div
  use:whenInViewport={{
    callback: () => isVisible.set(true),
    rootMargin: "200px",
  }}
  use:dPadTrigger={".trakt-card-content .trakt-link, .trakt-button-link"}
  class="trakt-card"
  data-navigation-type={$navigation}
  data-dpad-navigation={DpadNavigationType.Item}
  use:appendClassList={classList}
  {...attachments}
>
  <div
    class="trakt-card-content"
    data-highlight={highlight}
    class:trakt-card-transparent={variant === "transparent"}
    data-variant={variant}
    class:is-visible={isRendered}
  >
    {#if isRendered}
      {@render children()}
    {/if}
  </div>
</div>

<style>
  .trakt-card {
    all: unset;

    contain: layout style;

    position: relative;

    contain-intrinsic-width: var(--width-override-card, var(--width-card));
    min-width: var(--width-override-card, var(--width-card));
    contain-intrinsic-height: var(--height-override-card, var(--height-card));
    min-height: var(--height-override-card, var(--height-card));
  }

  .trakt-card[data-navigation-type="dpad"] {
    &:has(:global(.trakt-link)),
    &:has(:global(.trakt-button-link)) {
      .trakt-card-content {
        transform: scale(0.95);
        /* To compensate that we're scaling a non 1:1 aspect ratio element */
        padding-top: var(--ni-1);
        box-sizing: border-box;
      }

      &:focus-visible {
        &::after {
          content: "";

          position: absolute;
          top: 0;
          inset-inline-start: 0;

          width: var(--width-override-card, var(--width-card));
          height: var(--height-override-card, var(--height-card));

          outline: var(--border-thickness-xs) solid var(--color-link-active);
          outline-offset: calc(-1 * var(--border-thickness-xs));

          border-radius: var(--border-radius-m);
        }
      }
    }
  }

  .trakt-card-content {
    position: relative;

    width: var(--width-override-card, var(--width-card));
    height: var(--height-override-card, var(--height-card));

    border-radius: var(--border-radius-m);

    opacity: 0;
    transition: opacity var(--transition-increment) ease-in-out;

    &.is-visible {
      opacity: 1;
    }

    &.trakt-card-transparent {
      :global(.trakt-card-cover) {
        box-shadow: var(--shadow-base);
      }

      :global(.trakt-tag) {
        box-shadow: var(--shadow-floating);
      }

      :global(.trakt-action-button svg) {
        filter: drop-shadow(
          var(--ni-2) var(--ni-2) var(--ni-2)
            color-mix(in srgb, var(--color-shadow) 25%, transparent)
        );
      }
    }

    &[data-variant="quiet"] {
      background-color: color-mix(
        in srgb,
        var(--color-foreground) 3.5%,
        transparent
      );
      box-shadow: inset 0 0 0 var(--border-thickness-xxs)
        color-mix(in srgb, var(--color-foreground) 6%, transparent);
    }

    &:not(.trakt-card-transparent):not([data-variant="bare"]):not(
        [data-variant="quiet"]
      ) {
      /* `background-color`, not the `background` shorthand: the highlight
         below paints a layer into `background-image`, which the shorthand
         would silently reset. */
      background-color: var(--color-card-background);
      box-shadow: var(--shadow-base);
    }

    /*
      Highlighted - in practice, "this one is yours".

      A filled card rather than the rim this replaces: the rim was a
      full-strength purple line around an otherwise ordinary card, which read
      as an alert in a list where every neighbour is quiet.

      The fill is a --purple-* token, so it follows the tier palette: purple
      for VIP, neutral for FREE, gold for DIRECTOR.
    */
    &[data-highlight="accent"]:not(.trakt-card-transparent) {
      background-color: var(--color-card-background-own);
    }
  }
</style>
