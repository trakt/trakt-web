<script lang="ts">
  import type { Snippet } from "svelte";

  const {
    label,
    placement,
    isPressed,
    onclick,
    children,
  }: {
    label: string;
    placement: "top" | "bottom";
    isPressed?: boolean;
    onclick: () => void;
    children: Snippet;
  } = $props();
</script>

<button
  type="button"
  class="trakt-person-cover-button"
  data-placement={placement}
  aria-label={label}
  title={label}
  aria-pressed={isPressed}
  {onclick}
>
  <span>{@render children()}</span>
</button>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-person-cover-button {
    all: unset;

    position: absolute;
    inset-inline-end: 0;
    z-index: var(--layer-raised);

    display: grid;
    place-items: center;
    width: var(--ni-44);
    height: var(--ni-44);

    cursor: pointer;
    -webkit-tap-highlight-color: transparent;

    &[data-placement="top"] {
      top: 0;
    }

    &[data-placement="bottom"] {
      bottom: 0;
    }

    span {
      display: grid;
      place-items: center;
      width: var(--ni-30);
      height: var(--ni-30);
      border-radius: 50%;

      color: var(--shade-10);
      background: color-mix(in srgb, var(--shade-940) 76%, transparent);

      transition: var(--transition-increment) ease-in-out;
      transition-property: background, transform;
    }

    :global(svg) {
      width: var(--ni-18);
      height: var(--ni-18);
    }

    &[data-placement="top"] span {
      width: var(--ni-28);
      height: var(--ni-28);
    }

    &[data-placement="top"] :global(svg) {
      width: var(--ni-12);
      height: var(--ni-12);
    }

    &[aria-pressed="true"] span {
      color: var(--purple-300);
    }

    &[aria-pressed="true"] :global(svg) {
      width: var(--ni-14);
      height: var(--ni-14);
    }

    @include for-mouse {
      &:hover span {
        background: var(--shade-940);
      }
    }

    &:focus-visible span {
      outline: var(--border-thickness-xs) solid var(--purple-300);
    }

    &:active span {
      transform: scale(0.88);
    }
  }
</style>
