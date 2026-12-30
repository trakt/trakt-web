<script lang="ts">
  import { MotionDuration } from "../MotionDuration.ts";
</script>

<span
  class="trakt-delight-glow"
  style:--glow-duration="{MotionDuration.medium}ms"
></span>

<style>
  .trakt-delight-glow {
    display: none;

    position: absolute;
    inset: calc(-1 * var(--ni-8));
    border-radius: 50%;
    background-color: var(--purple-500);
    opacity: 0;
    pointer-events: none;

    @media (prefers-reduced-motion: reduce) {
      display: block;
      animation: delight-glow var(--glow-duration) ease-in-out both;
    }
  }

  @keyframes delight-glow {
    50% {
      opacity: 0.35;
    }
  }
</style>
