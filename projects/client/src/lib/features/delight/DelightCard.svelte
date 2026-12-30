<script lang="ts">
  import AutoCloseButton from "$lib/components/buttons/AutoCloseButton.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { prefersReducedMotion } from "$lib/utils/devices/prefersReducedMotion.ts";
  import { time } from "$lib/utils/timing/time.ts";
  import type { DelightCardProps } from "./DelightCardProps.ts";
  import { MotionCurve } from "./MotionCurve.ts";
  import { MotionDuration } from "./MotionDuration.ts";
  import { MotionSpring } from "./MotionSpring.ts";
  import { playMotion } from "./playMotion.ts";

  const {
    children,
    actions,
    leading,
    onclose,
    spring = "gentle",
    durationMs = time.seconds(6),
    isStill = false,
  }: DelightCardProps = $props();

  let card = $state<HTMLElement>();
  let isHovered = $state(false);
  let isFocused = $state(false);
  let isClosing = false;

  const rise = (element: HTMLElement) => {
    if (isStill || prefersReducedMotion()) return;

    playMotion({
      element,
      keyframes: [
        { transform: "translateY(var(--ni-24))", opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      options: { ...MotionSpring[spring], fill: "backwards" },
    });
  };

  const close = async () => {
    if (isClosing) return;
    isClosing = true;

    if (card && !prefersReducedMotion()) {
      await playMotion({
        element: card,
        keyframes: [
          { transform: "none", opacity: 1 },
          { transform: "translateY(var(--ni-16))", opacity: 0 },
        ],
        options: {
          duration: MotionDuration.short,
          easing: MotionCurve.in,
          fill: "forwards",
        },
      }).finished.catch(() => null);
    }

    onclose();
  };
</script>

<div
  class="trakt-delight-card"
  role="group"
  bind:this={card}
  {@attach rise}
  onpointerenter={() => (isHovered = true)}
  onpointerleave={() => (isHovered = false)}
  onfocusin={() => (isFocused = true)}
  onfocusout={() => (isFocused = false)}
>
  {@render leading?.()}

  <div class="delight-card-content">
    {@render children()}
  </div>

  {#if actions}
    <div class="delight-card-actions">
      {@render actions(close)}
    </div>
  {/if}

  <AutoCloseButton
    onclick={close}
    label={m.button_label_dismiss()}
    {durationMs}
    persistent={isHovered || isFocused}
  />
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-delight-card {
    display: flex;
    align-items: center;
    gap: var(--gap-m);

    width: 100%;
    min-width: 0;

    @include for-mobile {
      gap: var(--gap-s);
    }
  }

  .delight-card-content {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xxs);

    flex-grow: 1;
    min-width: 0;
  }

  .delight-card-actions {
    flex-shrink: 0;
  }
</style>
