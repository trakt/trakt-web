<script lang="ts">
  import AvatarStack from "$lib/components/avatar-stack/AvatarStack.svelte";
  import CaretRightIcon from "$lib/components/icons/CaretRightIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import type { AvatarPillProps } from "./AvatarPillProps.ts";

  const MOBILE_AVATAR_LIMIT = 3;

  const {
    avatars,
    countLabel,
    label,
    caption,
    ariaLabel,
    badge,
    indicator,
    color = "default",
    icon,
    href,
    onclick,
    noscroll,
    replacestate,
    surface = "filled",
  }: AvatarPillProps = $props();

  const hasAvatars = $derived(avatars.length > 0);
  const hasCaption = $derived(caption != null);
  const isStatic = $derived(onclick == null && href == null);
</script>

{#snippet pill()}
  <span
    class="trakt-avatar-pill"
    data-color={color}
    class:has-avatars={hasAvatars}
    data-surface={surface}
    class:is-static={isStatic}
    style:--pill-avatar-count={avatars.length}
    style:--pill-mobile-avatar-limit={MOBILE_AVATAR_LIMIT}
  >
    {#if hasAvatars}
      <span class="pill-avatars" class:has-badge={badge != null}>
        <span class="pill-stack">
          <AvatarStack
            {avatars}
            size="medium"
            mobileLimit={MOBILE_AVATAR_LIMIT}
          />
        </span>
        {#if badge}
          <span class="pill-badge" aria-hidden="true">
            {@render badge()}
          </span>
        {/if}
      </span>
    {/if}

    {#if icon}
      <span class="pill-icon" aria-hidden="true">
        {@render icon()}
      </span>
    {/if}

    <span
      class="pill-label"
      class:is-text-only={countLabel == null}
      class:has-caption={hasCaption}
    >
      {#if indicator}
        <span class="pill-indicator" aria-hidden="true">
          {@render indicator()}
        </span>
      {/if}
      {#if countLabel != null}
        <span class="pill-count bold">{countLabel}</span>
      {/if}
      <span class="pill-lines">
        <span class="pill-text" class:tag={hasCaption} class:bold={hasCaption}>
          {label}
        </span>
        {#if hasCaption}
          <span class="pill-caption tag">{caption}</span>
        {/if}
      </span>
    </span>

    {#if !isStatic}
      <span class="pill-caret" aria-hidden="true">
        <CaretRightIcon />
      </span>
    {/if}
  </span>
{/snippet}

{#if isStatic}
  {@render pill()}
{:else if onclick != null}
  <button
    type="button"
    class="trakt-avatar-pill-button"
    {onclick}
    aria-label={ariaLabel}
  >
    {@render pill()}
  </button>
{:else}
  <Link {href} {noscroll} {replacestate} color="inherit" label={ariaLabel}>
    {@render pill()}
  </Link>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  :global(.trakt-link):has(.trakt-avatar-pill) {
    text-decoration: none;
  }

  .trakt-avatar-pill-button {
    appearance: none;
    background: none;
    border: 0;
    padding: 0;
    margin: 0;
    font: inherit;
    color: inherit;
    cursor: pointer;
    text-align: start;
  }

  .trakt-avatar-pill {
    --height-pill-label: calc(var(--font-size-text) + var(--ni-2));
    --pill-avatar-size: var(--ni-24);

    display: inline-flex;
    align-items: center;
    gap: var(--ni-4);
    height: var(--segmented-select-segment-height);
    max-width: 100%;
    min-width: 0;
    padding: 0 var(--ni-8);
    box-sizing: border-box;
    border-radius: var(--border-radius-pill);

    background: color-mix(in srgb, var(--color-foreground) 5%, transparent);

    border: var(--ni-1) solid
      color-mix(in srgb, var(--color-border) 40%, transparent);
    color: inherit;

    cursor: pointer;
    white-space: nowrap;

    transition:
      transform var(--transition-increment) ease-out,
      background-color var(--transition-increment) ease-in-out,
      border-color var(--transition-increment) ease-out;

    &:active {
      transform: scale(0.97);
    }

    &.has-avatars {
      padding-inline-start: var(--ni-3);
    }

    &.is-static {
      cursor: default;

      &:active {
        transform: none;
      }
    }

    &[data-color="red"] {
      background: color-mix(
        in srgb,
        var(--color-background-red) 18%,
        transparent
      );
      border-color: color-mix(
        in srgb,
        var(--color-background-red) 45%,
        transparent
      );

      @include for-mouse {
        &:not(.is-static):hover {
          background: color-mix(
            in srgb,
            var(--color-background-red) 28%,
            transparent
          );
        }
      }
    }
  }

  /* Bare at rest, lit on hover. The rim stays, transparent, so the pill keeps
     the exact box it always had. Mouse only: on touch a wash that appears
     mid-tap reads as the control having been selected. */
  .trakt-avatar-pill[data-surface="hover"] {
    background: none;
    border-color: transparent;

    @include for-mouse {
      &:hover {
        background: color-mix(in srgb, var(--color-foreground) 10%, transparent);
      }
    }
  }

  .pill-icon {
    display: inline-flex;
    flex: 0 0 auto;
    padding-inline-start: var(--ni-4);
    color: var(--purple-500);

    :global(svg) {
      width: var(--ni-16);
      height: var(--ni-16);
    }
  }

  .pill-avatars {
    position: relative;
    display: inline-flex;
    pointer-events: none;
    flex: 0 0 auto;

    margin-inline-end: var(--ni-4);
  }

  // When the pill sits in an opted-in container, size it to the space
  // available: `100cqi` is the container's inline size. Once the pill no
  // longer fits, the avatar overlap grows from the preferred 50% toward ~78%,
  // spread over the visible overlaps so the pill shrinks exactly as fast as the
  // space does. `--pill-content-inline` approximates everything in the pill
  // except the overlapping avatars. Inert when no `avatar-pill` container
  // ancestor exists.
  @container avatar-pill (min-width: 0px) {
    .trakt-avatar-pill {
      --pill-available: 100cqi;
      --pill-content-inline: calc(var(--ni-136) + var(--ni-4));
      --pill-overlap-steps: max(var(--pill-avatar-count) - 1, 1);

      max-width: var(--pill-available);

      @include for-mobile {
        --pill-overlap-steps: max(
          min(var(--pill-avatar-count), var(--pill-mobile-avatar-limit)) - 1,
          1
        );
      }
    }

    .pill-avatars {
      --avatar-stack-overlap: calc(
        -1 *
          clamp(
            var(--pill-avatar-size) * 0.5,
            var(--pill-avatar-size) -
              (var(--pill-available) - var(--pill-content-inline)) /
              var(--pill-overlap-steps),
            var(--pill-avatar-size) * 0.78
          )
      );
    }
  }

  .pill-stack {
    display: inline-flex;
  }

  .pill-avatars.has-badge {
    --pill-badge-size: var(--ni-16);
    --pill-badge-offset: var(--ni-2);
    --pill-badge-radius: calc(var(--pill-badge-size) / 2);
    --pill-badge-center: calc(
      var(--pill-badge-radius) - var(--pill-badge-offset)
    );
    --pill-badge-cutout: calc(var(--pill-badge-radius) + var(--ni-1));

    .pill-stack {
      mask: radial-gradient(
        circle at calc(50% + var(--rtl-sign) * (50% - var(--pill-badge-center)))
          calc(100% - var(--pill-badge-center)),
        transparent var(--pill-badge-cutout),
        black calc(var(--pill-badge-cutout) + var(--ni-1) / 2)
      );
    }
  }

  .pill-badge {
    position: absolute;
    inset-inline-end: calc(-1 * var(--pill-badge-offset));
    inset-block-end: calc(-1 * var(--pill-badge-offset));
    z-index: 1;

    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--pill-badge-size);
    height: var(--pill-badge-size);
    border-radius: 50%;

    color: var(--shade-10);
    background: var(--purple-600);

    :global(svg) {
      width: var(--ni-10);
      height: var(--ni-10);
      color: var(--shade-10);
      fill: var(--shade-10);
    }
  }

  .pill-label {
    display: inline-flex;
    align-items: center;
    gap: var(--ni-4);
    height: var(--height-pill-label);
    min-width: 0;
    flex: 0 1 auto;
    padding-inline-end: var(--ni-4);

    &.is-text-only {
      padding-inline: var(--ni-8);
    }

    &.has-caption {
      height: auto;
      padding-inline-start: 0;
    }
  }

  .pill-lines {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .pill-text {
    opacity: 0.85;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .pill-caption {
    opacity: 0.6;
    line-height: 1.2;
  }

  .pill-indicator {
    display: inline-flex;
    align-items: center;
    flex: 0 0 auto;
    padding-inline-end: var(--ni-2);
  }

  .trakt-avatar-pill:not(.has-avatars) .pill-indicator {
    padding-inline-start: var(--ni-4);
  }

  .pill-count {
    flex: 0 0 auto;
    font-variant-numeric: tabular-nums;
  }

  .pill-caret {
    display: inline-flex;
    align-items: center;
    flex: 0 0 auto;

    // Cancel the pill's flex gap so the caret sits flush against the label.
    margin-inline-start: calc(-1 * var(--ni-4));
    opacity: 0.55;

    transition: opacity var(--transition-increment) ease-out;

    :global(svg) {
      width: var(--ni-14);
      height: var(--ni-14);
    }
  }

  .trakt-avatar-pill:hover .pill-caret {
    opacity: 0.9;
  }
</style>
