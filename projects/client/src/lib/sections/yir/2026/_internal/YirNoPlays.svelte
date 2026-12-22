<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";

  const { year }: { year: number } = $props();
</script>

<section class="trakt-yir-no-plays">
  <h1>{m.month_review_empty({ month: String(year) })}</h1>
  <p>{m.yir_2026_no_plays_body({ year: String(year) })}</p>
</section>

<style lang="scss">
  .trakt-yir-no-plays {
    box-sizing: border-box;
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--ni-16);
    padding: calc(var(--ni-104) + env(safe-area-inset-top, 0px)) var(--ni-24)
      var(--ni-32);
    background:
      radial-gradient(
        70% 90% at 50% 0%,
        color-mix(in srgb, var(--color-yir-accent) 22%, transparent),
        transparent 70%
      ),
      var(--color-yir-background);
    color: var(--color-yir-text-primary);
    text-align: center;

    h1 {
      margin: 0;
      max-width: var(--ni-640);
      font-family: var(--yir-font-display);
      font-size: clamp(var(--ni-32), min(9vw, 8dvh), var(--ni-80));
      line-height: 1.1;
      overflow-wrap: break-word;
    }

    p {
      margin: 0;
      max-width: var(--ni-480);
      color: var(--color-yir-text-secondary);
    }
  }
</style>
