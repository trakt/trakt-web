<script lang="ts">
  import Drawer from "$lib/components/drawer/Drawer.svelte";
  import DropdownGroup from "$lib/components/dropdown/DropdownGroup.svelte";
  import MoreIcon from "$lib/components/icons/MoreIcon.svelte";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import { disableTransitionOn } from "$lib/utils/actions/disableTransitionOn";
  import { time } from "$lib/utils/timing/time";
  import { scale } from "svelte/transition";
  import type { PopupMenuProps } from "./PopupMenuProps";
  import { closeOnSelect } from "./_internal/closeOnSelect";
  import { popupMenuHeadingContextAccessors } from "./popupMenuHeadingContextAccessors.ts";
  import { usePopupMenu } from "./_internal/usePopupMenu";

  const {
    items,
    mode = "overlay",
    size = "small",
    icon,
    label,
    title,
    heading: ownHeading,
    ...props
  }: PopupMenuProps = $props();

  const contextHeading = popupMenuHeadingContextAccessors.find();
  const heading = $derived(ownHeading ?? contextHeading);

  const isMobile = useMedia(WellKnownMediaQuery.mobile);
  const variant = $derived($isMobile ? "drawer" : "portal");

  const { menuTrigger, portal, isOpened, close } = $derived(
    usePopupMenu({ variant }),
  );
</script>

{#key variant}
  <button
    use:disableTransitionOn={"touch"}
    use:menuTrigger
    aria-haspopup="true"
    aria-label={label}
    aria-expanded={$isOpened}
    class="trakt-popup-menu-button"
    data-mode={mode}
    data-size={size}
    data-variant={variant}
    class:has-custom-icon={!!icon}
    class:has-drawer-open={$isOpened && variant === "drawer"}
    {...props}
  >
    {#if icon}
      {@render icon()}
    {:else}
      <MoreIcon {size} />
    {/if}
  </button>
{/key}

{#if variant === "drawer"}
  {#if $isOpened}
    <Drawer
      onClose={close}
      title={heading ? undefined : title}
      headerContent={heading}
      size="auto"
      elevated
    >
      <div style="display: contents" use:closeOnSelect={close}>
        <DropdownGroup style="menu">
          {@render items()}
        </DropdownGroup>
      </div>
    </Drawer>
  {/if}
{:else}
  {#if $isOpened}
    <div
      use:portal
      class="trakt-popup-menu-container"
      transition:scale={{ duration: time.seconds(0.15), start: 0.96 }}
    >
      <div class="spacer"></div>
      <DropdownGroup style="menu">
        {#if heading}
          <li class="trakt-popup-menu-heading">
            {@render heading()}
          </li>
        {/if}
        {@render items()}
      </DropdownGroup>
    </div>
  {/if}
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-popup-menu-heading {
    list-style: none;
  }

  $button-size: var(--ni-24);
  $button-padding: var(--ni-4);

  .trakt-popup-menu-button {
    all: unset;
    position: relative;

    display: flex;
    align-items: center;
    justify-content: center;

    width: $button-size;
    height: $button-size;
    padding: $button-padding;
    flex-shrink: 0;

    border-radius: var(--border-radius-m);
    color: var(--shade-10);

    transition: var(--transition-increment) ease-in-out;
    transition-property: color, background-color, transform;

    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;

    :global(svg) {
      transition: transform var(--transition-increment) ease-in-out;
    }

    &[data-mode="standalone"] {
      color: var(--color-text-primary);
    }

    &[data-size="normal"] {
      width: var(--ni-32);
      height: var(--ni-32);
    }

    &[disabled] {
      cursor: not-allowed;
      opacity: 0.3;
    }

    &:not(:disabled) {
      --active-background-color: var(--shade-10);
      --active-color: var(--purple-900);

      &[data-popup-state="opened"] {
        --active-background-color: transparent;
        --active-color: var(--color-text-primary);

        background-color: var(--active-background-color);
        color: var(--active-color);
      }

      @include for-mouse() {
        &:hover {
          background-color: var(--active-background-color);
          color: var(--active-color);
        }

        &[data-mode="standalone"]:not([data-popup-state="opened"]):hover {
          color: var(--color-text-primary);
          background-color: color-mix(
            in srgb,
            var(--color-foreground) 10%,
            transparent
          );
        }
      }
    }

    &:active {
      &[disabled] {
        animation: jiggle-wiggle var(--animation-duration-jiggle-wiggle)
          infinite;
      }
    }

    @include for-touch {
      &::after {
        position: absolute;
        content: "";
        width: 175%;
        height: 175%;
        border-radius: 50%;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        z-index: -1;
      }
    }

    &.has-drawer-open,
    &[data-popup-state="opened"] {
      :global(svg) {
        transform: rotate(90deg);
        animation: rotate-90 var(--transition-increment) ease-in;
      }

      &:global([data-popup-alignment="unaligned"]) {
        display: none;
      }
    }
  }

  .trakt-popup-menu-container {
    min-width: var(--ni-156);
    max-width: var(--ni-240);

    transform-origin: top;

    @include floating-list(absolute);

    &:global([data-popup-position="left"]) {
      transform-origin: top right;
    }

    &:global([data-popup-position="right"]) {
      transform-origin: top left;
    }

    &:global([data-popup-vertical="up"]) {
      display: flex;
      flex-direction: column-reverse;
      transform-origin: bottom;
    }

    &:global([data-popup-vertical="up"][data-popup-position="left"]) {
      transform-origin: bottom right;
    }

    &:global([data-popup-vertical="up"][data-popup-position="right"]) {
      transform-origin: bottom left;
    }

    div.spacer {
      height: calc($button-size + $button-padding * 2);
    }
  }
</style>
