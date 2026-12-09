<script lang="ts">
  import SummaryHeaderBulletDot from "../../../header-kit/SummaryHeaderBulletDot.svelte";
  import InlineMarkdown from "$lib/sections/components/markdown/InlineMarkdown.svelte";

  /*
    Trivia facts as a strip column, structurally the same as the sentiment
    bullets - a marker, then one short line - so the columns scan as one system.

    Facts arrive as markdown (titles come through italicised), so they render
    through the same inline markdown as the trivia card on this page.
  */
  const { facts }: { facts: ReadonlyArray<string> } = $props();
</script>

<ul class="trakt-summary-header-trivia">
  {#each facts as fact, index (index)}
    <li>
      <SummaryHeaderBulletDot />
      <div class="trivia-text" dir="auto">
        <InlineMarkdown text={fact} />
      </div>
    </li>
  {/each}
</ul>

<style lang="scss">
  .trakt-summary-header-trivia {
    display: flex;
    flex-direction: column;
    gap: var(--summary-header-row-gap, var(--ni-12));

    margin: 0;
    padding: 0;
    list-style: none;

    li {
      display: flex;
      align-items: flex-start;
      gap: var(--ni-10);
    }
  }

  .trivia-text {
    /* API text keeps its own direction; its lines still align with the page. */
    text-align: -webkit-match-parent;
    text-align: match-parent;

    font-size: var(--font-size-text);
    line-height: var(--ni-20);
    color: var(--color-text-primary);
    text-wrap: pretty;

    :global(p) {
      margin: 0;
    }
  }
</style>
