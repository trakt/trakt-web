<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import type { PreparingState } from "./PreparingState.ts";

  const {
    state,
    align = "center",
  }: { state: PreparingState; align?: "center" | "start" } = $props();

  const isDelayed = $derived(state === "delayed");
</script>

<section class="trakt-review-preparing" data-align={align} aria-live="polite">
  <h2>
    <i aria-hidden="true"></i>
    {isDelayed ? m.review_delayed_title() : m.review_preparing_title()}
  </h2>
  <p>{isDelayed ? m.review_delayed_body() : m.review_preparing_body()}</p>
</section>

<style lang="scss">
  .trakt-review-preparing {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--ni-12);
    max-width: var(--ni-640);
    margin-inline: auto;
    padding: var(--ni-48) var(--ni-24);
    text-align: center;

    &[data-align="start"] {
      align-items: flex-start;
      max-width: var(--ni-480);
      margin-inline: 0;
      padding: 0;
      text-align: start;
    }

    h2 {
      display: flex;
      align-items: center;
      gap: var(--ni-12);
      margin: 0;
    }

    i {
      flex-shrink: 0;
      width: var(--ni-8);
      height: var(--ni-8);
      border-radius: 50%;
      background: var(--color-month-review-accent);
      animation: review-preparing-pulse calc(5 * var(--transition-increment))
        ease-in-out infinite alternate;
    }

    p {
      margin: 0;
      color: var(--color-text-secondary);
      text-wrap: balance;
    }
  }

  @keyframes review-preparing-pulse {
    from {
      opacity: 1;
    }

    to {
      opacity: 0.25;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .trakt-review-preparing i {
      animation: none;
    }
  }
</style>
