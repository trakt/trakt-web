<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import type { LoreV2WatchFor } from "$lib/requests/models/LoreV2.ts";
  import { isLoreOpen } from "./isLoreOpen.ts";
  import LoreShowAnyway from "./LoreShowAnyway.svelte";
  import type { LoreWatch } from "./LoreWatch.ts";
  import { toClosedLoreName } from "./toClosedLoreName.ts";

  const {
    items,
    watch,
    revealed,
    onReveal,
  }: {
    items: ReadonlyArray<LoreV2WatchFor>;
    watch: LoreWatch;
    revealed: ReadonlySet<string>;
    onReveal: (key: string) => void;
  } = $props();

  const toSpoiler = ({ season }: LoreV2WatchFor) => ({
    reveals: "story" as const,
    season,
  });

  const isAllOpen = $derived(
    items.every((item) => isLoreOpen(toSpoiler(item), watch)),
  );
</script>

<section class="trakt-lore-watch-for">
  <h3>
    {isAllOpen ? m.header_lore_did_you_catch() : m.header_lore_keep_an_eye_on()}
  </h3>

  <ul>
    {#each items as item (item.key)}
      {@const isShown =
        isLoreOpen(toSpoiler(item), watch) || revealed.has(item.key)}
      <li>
        <p class="bold" dir="auto">{item.title}</p>
        <p class="secondary" dir="auto">{item.before}</p>
        <div aria-live="polite">
          {#if isShown}
            <p class="watch-after" dir="auto">{item.after}</p>
          {:else}
            <div class="watch-closed">
              <span class="small secondary">
                {toClosedLoreName(toSpoiler(item), watch)}
              </span>
              <LoreShowAnyway
                name={`${item.title}, ${toClosedLoreName(
                  toSpoiler(item),
                  watch,
                )}`}
                onclick={() => onReveal(item.key)}
              />
            </div>
          {/if}
        </div>
      </li>
    {/each}
  </ul>
</section>

<style lang="scss">
  .trakt-lore-watch-for {
    ul {
      margin: var(--gap-xs) 0 0;
      padding: 0;
      list-style: none;
    }

    li {
      display: flex;
      flex-direction: column;
      gap: var(--ni-4);
      padding-block: var(--ni-14);
      border-block-start: var(--border-thickness-xxs) solid
        color-mix(in srgb, var(--color-text-primary) 10%, transparent);
      overflow-wrap: anywhere;
    }

    .watch-after {
      margin-block-start: var(--ni-6);
    }

    .watch-closed {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--gap-xs);
    }
  }
</style>
