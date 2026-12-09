<script lang="ts">
  import PersonIcon from "./PersonIcon.svelte";
  import TheaterMaskIcon from "./TheaterMaskIcon.svelte";

  /*
    Names the face a tap brings in: the person while a character shows, the
    mask while the person shows. Flips like the cards it swaps.
  */
  const { isFlipped }: { isFlipped: boolean } = $props();
</script>

<span class="trakt-face-swap-icon" class:is-flipped={isFlipped}>
  <span class="face-swap-icon-side">
    <PersonIcon />
  </span>
  <span class="face-swap-icon-side is-back">
    <TheaterMaskIcon />
  </span>
</span>

<style lang="scss">
  .trakt-face-swap-icon {
    --flip-card-angle: 0deg;

    display: inline-grid;
    transition: var(--transition-flip-card);

    &.is-flipped {
      --flip-card-angle: 180deg;
    }
  }

  .face-swap-icon-side {
    grid-area: 1 / 1;
    display: flex;

    backface-visibility: hidden;
    transform: perspective(var(--ni-64)) rotateY(var(--flip-card-angle));

    &.is-back {
      transform: perspective(var(--ni-64))
        rotateY(calc(var(--flip-card-angle) - 180deg));
    }
  }
</style>
