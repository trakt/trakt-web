<script lang="ts">
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import FaceSwapIcon from "$lib/components/icons/FaceSwapIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { useCastFace } from "$lib/sections/lists/stores/useCastFace.ts";

  const { onswap }: { onswap?: (button: HTMLElement) => void } = $props();

  const { face, prime, toggle } = useCastFace();

  const swap = (event: MouseEvent) => {
    if (event.currentTarget instanceof HTMLElement) onswap?.(event.currentTarget);
    toggle();
  };
</script>

<div class="trakt-cast-face-toggle" data-face={$face}>
  <ActionButton
    label={$face === "actor"
      ? m.button_label_show_cast_characters()
      : m.button_label_show_cast_actors()}
    style="ghost"
    onclick={swap}
    onpointerenter={prime}
    onpointerdown={prime}
    onfocus={prime}
  >
    <FaceSwapIcon isFlipped={$face === "actor"} />
  </ActionButton>
</div>

<style lang="scss">
  .trakt-cast-face-toggle {
    display: contents;
  }
</style>
