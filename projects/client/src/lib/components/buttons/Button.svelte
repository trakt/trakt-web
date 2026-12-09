<script lang="ts">
  import { useActiveLink } from "$lib/stores/useActiveLink";
  import { clickOutside } from "$lib/utils/actions/clickOutside";
  import { disableTransitionOn } from "$lib/utils/actions/disableTransitionOn";
  import { Button } from "bits-ui";
  import { type Attachment, fromAction } from "svelte/attachments";
  import { useGuardedHref } from "../../features/auth/stores/useGuardedHref";
  import { createButtonHost } from "./_internal/createButtonHost.svelte";
  import type { TraktButtonProps } from "./TraktButtonProps";

  type TraktButtonAnchorProps = HTMLAnchorProps &
    TraktButtonProps & { onclickoutside?: (ev: CustomEvent) => void };

  const {
    label,
    children,
    variant = "primary",
    style = "flat",
    shape = "rounded",
    color = "custom",
    icon,
    iconPlacement = "end",
    subtitle,
    size,
    text = "capitalize",
    navigationType,
    disabled,
    "data-testid": dataTestId,
    ...props
  }: TraktButtonProps | TraktButtonAnchorProps = $props();

  const resolvedSize = $derived(
    size ?? (style === "ghost" ? "compact" : "normal"),
  );

  const { guardedHref, originalHref } = $derived(
    useGuardedHref((props as TraktButtonAnchorProps).href),
  );
  const hasClickOutside = $derived(
    (props as TraktButtonAnchorProps).onclickoutside != null,
  );
  const noscroll = $derived((props as TraktButtonAnchorProps).noscroll);
  const replacestate = $derived((props as TraktButtonAnchorProps).replacestate);

  const href = $derived($guardedHref);
  const { isActive } = $derived(useActiveLink($originalHref));

  const hasIcon = $derived(icon != null);
  // A trailing icon pushes away from the label; a leading one belongs beside
  // it, so only the trailing case spreads the row.
  const alignment = $derived(
    hasIcon && iconPlacement === "end" ? "default" : "centered",
  );

  const classList = $derived(
    [
      "trakt-button",
      href != null && "trakt-button-link",
      $isActive && "trakt-link-active",
    ]
      .filter(Boolean)
      .join(" "),
  );

  const disableTouchTransition: Attachment<HTMLElement> = (node) =>
    disableTransitionOn(node, "touch").destroy;

  const host = createButtonHost({
    getProps: () => props,
    getHref: () => href,
    getDisabled: () => disabled,
    getClassName: () => classList,
    getNoscroll: () => noscroll,
    getReplacestate: () => replacestate,
    getAttrs: () => ({
      "aria-label": label,
      "data-variant": variant,
      "data-alignment": alignment,
      "data-style": style,
      "data-shape": shape,
      "data-icon-placement": hasIcon ? iconPlacement : undefined,
      "data-color": color,
      "data-size": resolvedSize,
      "data-dpad-navigation": navigationType,
      "data-testid": dataTestId,
    }),
    get commonAttachments() {
      return hasClickOutside
        ? [disableTouchTransition, fromAction(clickOutside)]
        : [disableTouchTransition];
    },
  });
</script>

{#snippet buttonIcon()}
  {#if icon}
    <div class="button-icon">
      {@render icon()}
    </div>
  {/if}
{/snippet}

{#snippet contents()}
  {#if iconPlacement === "start"}
    {@render buttonIcon()}
  {/if}
  <div class="button-label">
    <p
      class="ellipsis bold"
      class:small={subtitle != null ||
        style === "underlined" ||
        resolvedSize === "compact"}
      class:capitalize={text === "capitalize"}
      class:uppercase={text === "uppercase"}
    >
      {@render children()}
    </p>
    {#if subtitle != null}
      <p class="button-subtitle">{@render subtitle()}</p>
    {/if}
  </div>
  {#if iconPlacement === "end"}
    {@render buttonIcon()}
  {/if}
{/snippet}

<Button.Root {...host.rootProps}>
  {@render contents()}
</Button.Root>

<style lang="scss">
  @use "$style/scss/mixins/index.scss" as *;

  // bits-ui renders the underlying element, so it never receives this
  // component's scope hash. Every selector is therefore wrapped in :global(),
  // anchored to the namespaced root, to survive Svelte's scoped-CSS pruning.
  $b: ".trakt-button";
  $on: ":not([disabled]):not([aria-disabled=true])";

  @mixin variant-styles($base, $color, $variant, $bg, $fg) {
    :global(#{$base}[data-color=#{$color}][data-variant=#{$variant}]) {
      --color-background-button: #{$bg};
      --color-foreground-button: #{$fg};
    }

    @include for-mouse {
      // `ghost`, `outline`, `tint` and `quiet` manage their own hover/focus and
      // rely on the colour tokens staying put (their strokes and fills fall
      // back to --color-background-button), so exclude them from the inversion.
      :global(
          #{$base}[data-color=#{$color}][data-variant=#{$variant}]:not([data-style=ghost]):not([data-style=outline]):not([data-style=tint]):not([data-style=quiet]):hover
        ),
      :global(
          #{$base}[data-color=#{$color}][data-variant=#{$variant}]:not([data-style=ghost]):not([data-style=outline]):not([data-style=tint]):not([data-style=quiet]):focus-visible
        ) {
        --color-foreground-button: #{$bg};
        --color-background-button: #{$fg};
      }
    }
  }

  @mixin color-styles($base, $color) {
    $bg: var(--color-background-#{$color});
    $fg: var(--color-foreground-#{$color});

    @if $color != "custom" {
      :global(#{$base}[data-color=#{$color}]) {
        --accent-button: var(--color-accent-#{$color}, #{$bg});
        --surface-button: #{$bg};
      }
    }

    @include variant-styles($base, $color, primary, $bg, $fg);
    @include variant-styles($base, $color, secondary, $fg, $bg);

    @include for-mouse {
      :global(#{$base}[data-color=#{$color}]:focus-visible) {
        outline: var(--border-thickness-xs) solid
          var(--color-foreground-button);
      }
    }
  }

  :global(#{$b}) {
    --color-background-button-outline: color-mix(
      in srgb,
      var(--color-background-button) 10%,
      var(--color-foreground) 90%
    );

    --scale-factor-button: 1;
    --button-height: var(--ni-48);

    all: unset;
    display: flex;
    align-items: center;
    gap: var(--gap-m);
    min-width: var(--ni-40);
    padding: var(--ni-16) var(--ni-20);
    flex-shrink: 0;
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;

    background: var(--color-background-button);
    color: var(--color-foreground-button);

    position: relative;
    overflow: hidden;

    transition: var(--transition-increment) cubic-bezier(0.22, 1, 0.36, 1);
    transition-property:
      box-shadow, outline, outline-offset, padding, transform, color,
      background, text-decoration;
  }

  :global(#{$b} .button-icon) {
    display: flex;
    align-items: center;
    gap: var(--gap-xs);
  }

  // Needed to make ellipses work with flex
  // https://css-tricks.com/flexbox-truncated-text/
  :global(#{$b} .button-label) {
    min-width: 0;
  }

  :global(#{$b} p),
  :global(#{$b} .button-label),
  :global(#{$b} .button-icon) {
    z-index: var(--layer-base);
  }

  :global(#{$b}.trakt-button-link[data-style=ghost].trakt-link-active) {
    color: var(--color-background-button);
  }

  :global(#{$b}.trakt-button-link[data-style=underlined].trakt-link-active) {
    text-decoration-color: color-mix(
      in srgb,
      var(--color-background-button) 80%,
      white 20%
    );
    text-decoration-line: underline;
  }

  @each $color in "purple", "red", "blue", "orange", "default", "custom" {
    @include color-styles($b, $color);
  }

  :global(#{$b}[data-alignment=default]) {
    justify-content: space-between;
  }

  :global(#{$b}[data-alignment=centered]) {
    justify-content: center;
  }

  // TODO: revert this once the dynamic scaling is figured out
  :global(#{$b}[data-size=small] .button-label p),
  :global(#{$b}[data-size=tag] .button-label p) {
    font-size: 0.75rem;
  }

  :global(#{$b}[data-size=small] .button-icon svg),
  :global(#{$b}[data-size=tag] .button-icon svg) {
    width: auto;
    height: var(--ni-18);
  }

  :global(#{$b}[data-size=small]) {
    --button-height: var(--ni-40);
    padding: var(--ni-12) var(--ni-16);
    gap: var(--ni-12);
  }

  :global(#{$b}[data-size=tag]) {
    --button-height: var(--ni-20);
    padding: var(--ni-2) var(--ni-10);
    min-width: var(--ni-48);
    box-sizing: border-box;
  }

  // Beside a section label: the height and caps of the section's filter pills.
  :global(#{$b}[data-size=pill]) {
    --button-height: calc(var(--ni-24) + var(--ni-2));
    padding: 0 var(--ni-12);
    gap: var(--ni-6);
    min-width: 0;
  }

  :global(#{$b}[data-size=pill] .button-label p) {
    @include label;
    line-height: 1;
  }

  :global(#{$b}[data-size=pill] .button-icon svg) {
    width: var(--ni-14);
    height: var(--ni-14);
  }

  // `--button-height-custom` lets one placement set its own height (say a
  // dense list row) without a new size; the size's height stays the default.
  :global(#{$b}),
  :global(#{$b}::before),
  :global(#{$b}:active[disabled]) {
    height: var(--button-height-custom, var(--button-height));
    box-sizing: border-box;
    border-radius: var(--border-radius-pill);
  }

  // A leading icon reads as part of the label rather than a separate control,
  // so it sits closer than the trailing default.
  :global(#{$b}[data-icon-placement=start]) {
    gap: var(--gap-s);
  }

  // Fully rounded ends. Half the button's own height, so every size lands on a
  // true pill instead of an approximated large radius.
  :global(#{$b}[data-shape=pill]),
  :global(#{$b}[data-shape=pill]::before),
  :global(#{$b}[data-shape=pill]:active[disabled]) {
    border-radius: calc(var(--button-height-custom, var(--button-height)) / 2);
  }

  :global(#{$b}::before) {
    content: "";

    position: absolute;
    top: 0;
    inset-inline-start: 0;
    width: 100%;

    opacity: 0;
    transition: opacity var(--transition-increment) ease-in-out;
  }

  @include for-mouse {
    :global(#{$b}:hover::before),
    :global(#{$b}:focus-visible::before) {
      opacity: 1;
    }
  }

  :global(#{$b}:active::before) {
    opacity: 0;
  }

  :global(#{$b}:active[disabled]) {
    animation: jiggle-wiggle var(--animation-duration-jiggle-wiggle) infinite;
  }

  :global(#{$b}:focus-visible) {
    outline: var(--border-thickness-xs) solid
      var(--color-background-button-outline);
    outline-offset: var(--ni-2);
  }

  :global(#{$b}[disabled]),
  :global(#{$b}[aria-disabled=true]) {
    cursor: not-allowed;
    color: var(--color-foreground-button-disabled);
    background: var(--color-surface-button-disabled);
  }

  :global(#{$b}[disabled]::before),
  :global(#{$b}[aria-disabled=true]::before) {
    display: none;
  }

  :global(#{$b}[data-style=ghost]) {
    transform: scale(var(--scale-factor-button));
    background: transparent;
  }

  :global(#{$b}[data-style=ghost][data-size=compact]) {
    --button-height: var(--ni-32);
    padding: var(--ni-8) var(--ni-12);
    gap: var(--gap-xs);
  }

  :global(#{$b}[data-style=ghost][data-size=compact] .button-icon svg) {
    width: auto;
    height: var(--ni-16);
  }

  :global(#{$b}[data-style=ghost]:not([data-variant=secondary])) {
    color: var(--color-foreground);
  }

  :global(#{$b}[data-style=ghost][disabled]),
  :global(#{$b}[data-style=ghost][aria-disabled=true]) {
    color: var(--color-foreground-button-disabled);
  }

  @include for-mouse {
    :global(#{$b}[data-style=ghost]:hover#{$on}) {
      color: var(--color-foreground-button);
    }

    :global(#{$b}[data-style=ghost]:hover#{$on}[data-size=tag]) {
      outline: var(--border-thickness-xs) solid var(--color-background-button);
    }

    :global(#{$b}[data-style=ghost]:hover#{$on}[data-variant=primary]) {
      background: var(--color-background-button);
    }

    :global(#{$b}[data-style=ghost]:hover#{$on}[data-variant=secondary]) {
      background: color-mix(
        in srgb,
        var(--color-foreground-button) 10%,
        transparent 90%
      );
    }
  }

  :global(#{$b}[data-style=ghost]:active#{$on}) {
    transform: scale(calc(var(--scale-factor-button) * 0.92));
  }

  :global(#{$b}[data-style=ghost][data-size=tag]) {
    --button-height: var(--ni-14);
    margin-block: var(--ni-2);
    padding: 0 var(--ni-8);
    min-width: var(--ni-36);
    outline: var(--border-thickness-xxs) solid var(--color-foreground);
  }

  :global(#{$b}[data-style=ghost][data-size=tag] .button-label p) {
    font-size: var(--font-size-tag);
  }

  @include flat-outline-button(
    $b,
    var(--accent-button),
    var(--surface-button),
    scale(calc(var(--scale-factor-button) * 0.97)),
    ":not([data-color='custom'])"
  );

  :global(#{$b}[data-style=flat][data-color=custom]:active#{$on}) {
    transform: scale(calc(var(--scale-factor-button) * 0.97));
  }

  :global(#{$b}[data-style=underlined]) {
    --underline-offset: var(--ni-4);
    --line-thickness: var(--ni-2);

    background: transparent;
    text-decoration-color: transparent;
    color: var(--color-foreground);

    text-underline-offset: var(--underline-offset);
    text-decoration-thickness: var(--line-thickness);
    line-height: calc(100% + var(--underline-offset) + var(--line-thickness));
  }

  :global(#{$b}[data-style=underlined][disabled]),
  :global(#{$b}[data-style=underlined][aria-disabled=true]) {
    color: var(--color-foreground-button-disabled);
  }

  @include for-mouse {
    :global(#{$b}[data-style=underlined]:hover#{$on}) {
      text-decoration-line: underline;
      text-decoration-color: var(--color-foreground);
    }

    :global(#{$b}[data-style=underlined]:hover#{$on}:not(.trakt-link-active)) {
      color: color-mix(
        in srgb,
        var(--color-foreground-button) 80%,
        white 20%
      );
    }
  }

  // Softer alternative to `flat`: transparent fill with a coloured stroke.
  // The stroke defaults to the button's own colour token; text defaults to the
  // page foreground (like `ghost`) so it stays legible on any surface. Both can
  // be overridden per-instance via `--color-outline-stroke` / `--color-outline-text`.
  // `--outline-tint` washes the fill with that share of the stroke, for an
  // outline that reads as "on" (an active or selected state).
  :global(#{$b}[data-style=outline]) {
    --color-button-stroke: var(
      --color-outline-stroke,
      var(--color-background-button)
    );

    background: color-mix(
      in srgb,
      var(--color-button-stroke) var(--outline-tint, 0%),
      transparent
    );
    color: var(--color-outline-text, var(--color-foreground));
    box-shadow: inset 0 0 0 var(--border-thickness-xxs)
      var(--color-button-stroke);
  }

  // Secondary flips the accent from the stroke to the text: the border is the
  // faint foreground tint and the label carries the saturated colour (which the
  // variant swap parks in --color-foreground-button), so secondaries stay
  // distinct per colour. Declared before the disabled rule so disabled wins.
  :global(#{$b}[data-style=outline][data-variant=secondary]) {
    color: var(--color-outline-text, var(--color-foreground-button));
  }

  // Mute the disabled outline: stroke drops to the flat button's disabled
  // surface tone so the border recedes (a brighter grey would read louder than
  // the enabled state), text to the disabled foreground. The outline `color`
  // rule above would otherwise win on source order, so set it explicitly here.
  :global(#{$b}[data-style=outline][disabled]),
  :global(#{$b}[data-style=outline][aria-disabled=true]) {
    --color-button-stroke: var(--color-surface-button-disabled);

    color: var(--color-foreground-button-disabled);
  }

  @include for-mouse {
    // Hover deepens whatever tint the outline already wears.
    :global(#{$b}[data-style=outline]:hover#{$on}) {
      background: color-mix(
        in srgb,
        var(--color-button-stroke) calc(var(--outline-tint, 0%) + 18%),
        transparent
      );
    }
  }

  :global(#{$b}[data-style=outline]:active#{$on}) {
    transform: scale(calc(var(--scale-factor-button) * 0.97));
  }

  // Overlay action pill: a coloured stroke over a faint fill of the same hue.
  // The fill reads the button's own colour; stroke and label read the
  // per-colour tint tokens from modes.scss, falling back to the button colour.
  :global(#{$b}[data-style=tint]) {
    --color-button-stroke: var(
      --color-tint-stroke,
      var(--color-background-button)
    );

    background: color-mix(
      in srgb,
      var(--color-background-button) var(--tint-fill-rest),
      transparent
    );
    color: var(--color-tint-foreground, var(--color-foreground));
    box-shadow: inset 0 0 0 var(--border-thickness-xxs)
      var(--color-button-stroke);
  }

  :global(#{$b}[data-style=tint][data-color=purple]) {
    --color-tint-stroke: var(--color-tint-stroke-purple);
    --color-tint-foreground: var(--color-tint-foreground-purple);
  }

  :global(#{$b}[data-style=tint][data-color=red]) {
    --color-tint-stroke: var(--color-tint-stroke-red);
    --color-tint-foreground: var(--color-tint-foreground-red);
  }

  :global(#{$b}[data-style=tint][disabled]),
  :global(#{$b}[data-style=tint][aria-disabled=true]) {
    --color-button-stroke: var(--color-surface-button-disabled);

    background: transparent;
    color: var(--color-foreground-button-disabled);
  }

  // The way out of an overlay: no stroke, no fill, a quiet label that steps up
  // to the foreground on hover.
  :global(#{$b}[data-style=quiet]) {
    background: transparent;
    color: var(--color-quiet-foreground, var(--color-text-secondary));
  }

  :global(#{$b}[data-style=quiet][disabled]),
  :global(#{$b}[data-style=quiet][aria-disabled=true]) {
    background: transparent;
  }

  // The flat ring takes the button's foreground, which is near-white on light;
  // these two ring in their own label colour so focus stays visible.
  :global(#{$b}[data-style=tint]:focus-visible),
  :global(#{$b}[data-style=quiet]:focus-visible) {
    outline-color: currentColor;
  }

  @include for-mouse {
    :global(#{$b}[data-style=tint]:hover#{$on}) {
      background: color-mix(
        in srgb,
        var(--color-background-button) var(--tint-fill-hover),
        transparent
      );
    }

    :global(#{$b}[data-style=quiet]:hover#{$on}) {
      background: color-mix(in srgb, var(--color-foreground) 6%, transparent);
      color: var(--color-foreground);
    }
  }

  :global(#{$b}[data-style=tint]:active#{$on}),
  :global(#{$b}[data-style=quiet]:active#{$on}) {
    transform: scale(calc(var(--scale-factor-button) * 0.97));
  }
</style>
