<script lang="ts">
  import type { RecapPlayerProgressProps } from "./RecapPlayerProgressProps.ts";

  const { bars, position, timer }: RecapPlayerProgressProps = $props();
</script>

<div class="trakt-recap-player-progress" aria-hidden="true">
  {#each bars as { key, start, count } (key)}
    {@const done = position - start}
    <span class:is-done={done >= count} style:flex-grow={Math.sqrt(count)}>
      {#if done >= 0 && done < count}
        {#key position}
          <i
            class:is-running={timer.isRunning}
            style:animation-duration="{timer.seconds}s"
            style:--bar-from={done / count}
            style:--bar-to={(done + 1) / count}
            onanimationend={timer.onEnd}
          ></i>
        {/key}
      {/if}
    </span>
  {/each}
</div>

<style>
  .trakt-recap-player-progress {
    display: flex;
    gap: var(--ni-4);

    span {
      flex-basis: 0;
      height: var(--ni-3);
      overflow: hidden;
      border-radius: var(--ni-2);
      background: color-mix(in srgb, var(--shade-10) 28%, transparent);

      &.is-done {
        background: var(--shade-10);
      }
    }

    i {
      display: block;
      height: 100%;
      background: var(--shade-10);
      transform: scaleX(var(--bar-to));
      transform-origin: left;
      animation: recap-bar-fill linear both paused;

      &:dir(rtl) {
        transform-origin: right;
      }

      &.is-running {
        animation-play-state: running;
      }
    }
  }

  @keyframes recap-bar-fill {
    from {
      transform: scaleX(var(--bar-from));
    }
  }
</style>
