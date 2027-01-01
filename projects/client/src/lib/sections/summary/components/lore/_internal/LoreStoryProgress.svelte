<script lang="ts">
  import type { LoreStoryProgressProps } from "./LoreStoryProgressProps.ts";

  const { segments, position, timer }: LoreStoryProgressProps = $props();
</script>

<div class="trakt-lore-story-progress" aria-hidden="true">
  {#each segments as { key, isPartStart }, index (key)}
    <span
      class:is-done={index < position || (!timer && index === position)}
      class:is-part={isPartStart}
    >
      {#if timer && index === position}
        <i
          class:is-running={timer.isRunning}
          style:animation-duration="{timer.seconds}s"
          onanimationend={timer.onEnd}
        ></i>
      {/if}
    </span>
  {/each}
</div>

<style>
  .trakt-lore-story-progress {
    display: flex;
    gap: var(--ni-4);

    span {
      flex: 1;
      height: var(--ni-3);
      overflow: hidden;
      border-radius: var(--ni-2);
      background: color-mix(in srgb, var(--shade-10) 28%, transparent);

      &.is-done {
        background: var(--shade-10);
      }

      &.is-part {
        margin-inline-start: var(--ni-8);
      }
    }

    i {
      display: block;
      height: 100%;
      background: var(--shade-10);
      transform-origin: left;
      animation: story-fill linear both paused;

      &:dir(rtl) {
        transform-origin: right;
      }

      &.is-running {
        animation-play-state: running;
      }
    }
  }

  @keyframes story-fill {
    from {
      transform: scaleX(0);
    }
  }
</style>
