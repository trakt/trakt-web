<script lang="ts">
  import { DpadNavigationType } from "$lib/features/navigation/models/DpadNavigationType";
  import { appendGlobalParameters } from "$lib/features/parameters/appendGlobalParameters";
  import { useActiveLink } from "$lib/stores/useActiveLink";
  import { triggerWithKeyboard } from "$lib/utils/actions/triggerWithKeyboard";
  import { useGuardedHref } from "../../features/auth/stores/useGuardedHref";

  const {
    children,
    target,
    color = "default",
    underline = "always",
    focusable = true,
    noscroll,
    replacestate,
    label,
    navigationType,
    disabled,
    activeMatch = "exact",
    ...props
  }: ChildrenProps &
    HTMLAnchorProps &
    HTMLElementProps & {
      /** quiet: the text's own colour, a faint underline that fills on hover. */
      color?: "default" | "classic" | "inherit" | "accent" | "quiet";
      underline?: "always" | "hover" | "none";
      focusable?: boolean;
      navigationType?: DpadNavigationType;
      activeMatch?: "exact" | "nested";
    } = $props();

  const { guardedHref, originalHref } = $derived(useGuardedHref(props.href));
  const { isActive } = $derived(
    useActiveLink($originalHref, { nested: activeMatch === "nested" }),
  );

  const href = $derived($guardedHref);
</script>

<a
  {target}
  use:triggerWithKeyboard
  use:appendGlobalParameters={href}
  data-sveltekit-keepfocus
  data-sveltekit-noscroll={noscroll}
  data-sveltekit-replacestate={replacestate}
  tabindex={focusable ? 0 : -1}
  data-color={color}
  data-underline={underline}
  aria-label={label}
  class:trakt-link={!!href}
  class:trakt-link-active={$isActive}
  data-dpad-navigation={navigationType}
  class:trakt-no-link={!href || disabled}
  {...props}
  {href}
>
  {@render children?.()}
</a>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-link {
    -webkit-tap-highlight-color: transparent;
    color: inherit;
    cursor: pointer;
    transition: var(--transition-increment) ease-in-out;
    transition-property: color, text-decoration;
    display: inline;
    position: relative;

    :global(p),
    :global(span) {
      color: inherit;
    }

    text-decoration: underline;
    text-underline-offset: var(--ni-2);
    text-decoration-thickness: var(--ni-2);

    &:focus-visible {
      outline: none;
      position: relative;
    }

    &[data-underline="none"] {
      text-decoration: none;
    }

    &[data-underline="hover"] {
      text-decoration: none;

      &:focus-visible {
        text-decoration: underline;
      }

      @include for-mouse {
        &:hover {
          text-decoration: underline;
        }
      }
    }

    &[data-color="default"] {
      @include default-link-style;

      &.trakt-link-active {
        &,
        &:visited {
          color: var(--color-link-active);
        }
      }
    }

    &[data-color="accent"] {
      text-decoration-color: var(--color-link-active);

      &,
      &:visited {
        color: var(--color-link-active);
      }
    }

    &[data-color="quiet"] {
      text-decoration-color: color-mix(in srgb, currentColor 40%, transparent);
      text-decoration-thickness: var(--ni-1);
      transition-property: text-decoration-color;

      &:focus-visible {
        text-decoration-color: currentColor;
      }

      @include for-mouse {
        &:hover {
          text-decoration-color: currentColor;
        }
      }
    }

    &[data-color="classic"] {
      display: inline;

      &:visited {
        color: var(--red-300);
        text-decoration-color: var(--red-300);
      }

      @include for-mouse {
        &:hover {
          color: var(--purple-600);
          text-decoration-color: var(--purple-300);
        }
      }
    }
  }

  .trakt-no-link {
    all: unset;
    pointer-events: none;
  }
</style>
