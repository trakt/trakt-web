<script lang="ts">
  import CheckIcon from "$lib/components/icons/CheckIcon.svelte";
  import UserAvatar from "$lib/sections/lists/components/UserAvatar.svelte";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName.ts";
  import type { WatchWithPickerRowProps } from "./WatchWithPickerRowProps.ts";

  const { friend, isSelected, isDisabled, onToggle }: WatchWithPickerRowProps =
    $props();
</script>

<button
  type="button"
  class="trakt-watch-with-picker-row"
  aria-pressed={isSelected}
  disabled={isDisabled}
  onclick={onToggle}
>
  <span aria-hidden="true"><UserAvatar user={friend} linked={false} /></span>
  <span class="row-name bold ellipsis" data-hj-suppress data-sentry-mask>
    {toDisplayableName(friend)}
  </span>
  <span class="row-mark" aria-hidden="true">
    <CheckIcon />
  </span>
</button>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-watch-with-picker-row {
    all: unset;

    display: flex;
    align-items: center;
    gap: var(--gap-s);

    width: 100%;
    height: var(--ni-64);
    padding-inline: var(--ni-12);
    box-sizing: border-box;

    border-radius: var(--border-radius-l);
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;

    transition:
      background-color var(--transition-increment) ease-in-out,
      opacity var(--transition-increment) ease-in-out;

    .row-name {
      flex: 1;
      min-width: 0;
    }

    .row-mark {
      display: flex;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;

      width: var(--ni-24);
      height: var(--ni-24);
      box-sizing: border-box;

      border: var(--border-thickness-xs) solid var(--color-border);
      border-radius: 50%;
      color: var(--color-foreground-purple);

      transition:
        background-color var(--transition-increment) ease-in-out,
        border-color var(--transition-increment) ease-in-out;

      :global(svg) {
        width: var(--ni-16);
        height: var(--ni-16);

        opacity: 0;
        transform: scale(0.6);
        transition:
          opacity var(--transition-increment) ease-in-out,
          transform var(--transition-increment) ease-in-out;
      }
    }

    &[aria-pressed="true"] {
      background-color: color-mix(
        in srgb,
        var(--color-background-purple) 14%,
        transparent
      );

      .row-mark {
        border-color: var(--color-background-purple);
        background-color: var(--color-background-purple);

        :global(svg) {
          opacity: 1;
          transform: none;
        }
      }
    }

    &:disabled {
      cursor: default;
      opacity: 0.4;
    }

    &:focus-visible {
      outline: var(--border-thickness-xs) solid var(--purple-300);
      outline-offset: calc(-1 * var(--border-thickness-xs));
    }

    @include for-mouse {
      &:not(:disabled, [aria-pressed="true"]):hover {
        background-color: var(--color-card-background);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      &,
      .row-mark,
      .row-mark :global(svg) {
        transition: none;
      }
    }
  }
</style>
