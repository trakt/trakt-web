<script lang="ts">
  import AutoCloseButton from "$lib/components/buttons/AutoCloseButton.svelte";
  import Button from "$lib/components/buttons/Button.svelte";
  import MessageWithLink from "$lib/components/link/MessageWithLink.svelte";
  import MessageWithBold from "$lib/components/text/MessageWithBold.svelte";
  import { m } from "$lib/features/i18n/messages.ts";
  import { useMobileNavbarHeight } from "$lib/sections/navbar/useMobileNavbarHeight.ts";
  import { useMotionDuration } from "$lib/stores/css/useMotionDuration.ts";
  import { time } from "$lib/utils/timing/time.ts";
  import { riseFade } from "$lib/utils/transitions/riseFade.ts";
  import type { Snippet } from "svelte";
  import { cubicIn, cubicOut } from "svelte/easing";

  type SnackbarAction = {
    text: string;
    label: string;
    onAction: () => void;
    style?: "outline" | "flat";
  };

  type SnackbarContent =
    | { message: string; href?: string; children?: never }
    | { message?: never; href?: never; children: Snippet };

  type SnackbarProps =
    & {
      open: boolean;
      onDismiss: () => void;
      title?: string;
      action?: SnackbarAction;
      variant?: "default" | "error";
      dismissDurationMs?: number;
      persistent?: boolean;
      dismissible?: boolean;
    }
    & SnackbarContent;

  const {
    open,
    onDismiss,
    title,
    message,
    href,
    children,
    action,
    variant = "default",
    dismissDurationMs,
    persistent,
    dismissible = true,
  }: SnackbarProps = $props();

  const { height: navbarHeight } = useMobileNavbarHeight();

  const motionDuration = useMotionDuration();

  const enterTransition = $derived({
    duration: $motionDuration(time.seconds(0.26)),
    distance: 16,
    easing: cubicOut,
  });

  const exitTransition = $derived({
    duration: $motionDuration(time.seconds(0.2)),
    distance: 16,
    easing: cubicIn,
  });
</script>

{#snippet actionButton()}
  {#if action}
    <Button
      size="small"
      variant="primary"
      color="purple"
      style={action.style ?? "flat"}
      label={action.label}
      onclick={action.onAction}
    >
      {action.text}
    </Button>
  {/if}
{/snippet}

{#if open}
  <div
    class="trakt-snackbar"
    role="status"
    aria-live="polite"
    aria-atomic="true"
    style="bottom: {$navbarHeight}px;"
    data-variant={variant}
    in:riseFade|global={enterTransition}
    out:riseFade|global={exitTransition}
  >
    {#if title}
      <span class="bold">{title}</span>
    {/if}

    <div class="snackbar-content">
      {#if children}
        <div class="snackbar-message">
          {@render children()}
        </div>
      {:else}
        <p class="snackbar-message">
          {#if href}
            <MessageWithLink {message} {href} target="_blank" />
          {:else}
            <MessageWithBold {message} />
          {/if}
        </p>
      {/if}
      {@render actionButton()}
      {#if dismissible}
        <AutoCloseButton
          onclick={onDismiss}
          label={m.button_label_close()}
          durationMs={dismissDurationMs}
          {persistent}
        />
      {/if}
    </div>
  </div>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-snackbar {
    --color-outline-stroke: var(--color-snackbar-action-stroke);

    position: fixed;
    left: 50%;
    translate: -50% 0;
    z-index: var(--layer-top);

    width: min(var(--ni-480), calc(100dvw - var(--ni-32)));
    padding: var(--ni-12) var(--ni-16);
    box-sizing: border-box;
    text-align: start;

    display: flex;
    flex-direction: column;
    gap: var(--gap-micro);

    background-color: var(--color-modal-background);
    border: var(--ni-1) solid var(--color-border);
    border-radius: var(--border-radius-l);
    box-shadow: var(--shadow-raised);
    backdrop-filter: blur(var(--ni-16));

    margin-bottom: calc(var(--ni-24) + var(--layout-bottom-dock-height, 0px));
    transition: margin-bottom var(--transition-increment) ease-out;

    .snackbar-content {
      display: flex;
      align-items: center;
      gap: var(--ni-12);
    }

    &[data-variant="error"] {
      border: var(--ni-1) solid var(--red-500);
    }

    @include for-tablet-sm-and-below {
      margin-bottom: calc(var(--ni-8) + var(--layout-bottom-dock-height, 0px));
    }
  }

  .snackbar-message {
    flex: 1;
  }
</style>
