<script lang="ts">
  /*
    Where the title sits among its siblings: one bar per state, filled up to
    and including the current one, the label under each. Every tab of the
    Insights drawer uses it, so the count and the words are the caller's.
    The bars are a picture; the scale's aria-label carries the meaning.
  */
  const {
    steps,
    current,
    color,
    label,
  }: {
    steps: ReadonlyArray<string>;
    current: number;
    color: string;
    label: string;
  } = $props();
</script>

<ol class="trakt-insights-step-scale" style:--step-color={color} aria-label={label}>
  {#each steps as step, index (step)}
    <li class:is-reached={index < current} class:is-current={index + 1 === current}>
      <span class="step-bar"></span>
      <span class="step-label">{step}</span>
    </li>
  {/each}
</ol>

<style>
  .trakt-insights-step-scale {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: 1fr;
    gap: var(--ni-4);

    margin: 0;
    padding: 0;
    list-style: none;
  }

  li {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--ni-8);
    min-width: 0;
  }

  .step-bar {
    width: 100%;
    height: var(--ni-4);
    border-radius: var(--border-radius-pill);
    background: color-mix(in srgb, var(--color-foreground) 12%, transparent);
    transition: background-color calc(2 * var(--transition-increment)) ease-out;

    .is-reached & {
      background: var(--step-color);
    }
  }

  .step-label {
    font-size: var(--ni-12);
    font-weight: 500;
    line-height: 1.2;
    white-space: nowrap;
    color: var(--color-text-quiet);

    .is-current & {
      font-weight: 700;
      color: var(--color-text-primary);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .step-bar {
      transition: none;
    }
  }
</style>
