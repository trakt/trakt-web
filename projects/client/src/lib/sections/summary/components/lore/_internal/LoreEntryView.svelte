<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import type {
    LoreV2Chapter,
    LoreV2Entry,
  } from "$lib/requests/models/LoreV2.ts";
  import type { LoreV2Source } from "$lib/requests/models/LoreV2Source.ts";
  import { toSourceLabel } from "./toSourceLabel.ts";

  const {
    entry,
    form,
    source,
    index,
  }: {
    entry: LoreV2Entry;
    form: LoreV2Chapter["form"];
    source: LoreV2Source | null;
    index: number;
  } = $props();
</script>

<article class="trakt-lore-entry" data-variant={form}>
  {#if form === "readings"}
    <span class="entry-eyebrow small secondary">
      {m.text_lore_reading({ number: index + 1 })}
    </span>
  {/if}
  {#if form === "timeline" && entry.when}
    <span class="entry-eyebrow small secondary">{entry.when}</span>
  {/if}

  <h4 dir="auto">{entry.title}</h4>

  {#if form === "compare" && entry.inSource}
    <dl class="entry-sides">
      <div>
        <dt>{toSourceLabel(source)}</dt>
        <dd class="entry-source" dir="auto">{entry.inSource}</dd>
      </div>
      <div>
        <dt>{m.text_lore_on_screen()}</dt>
        <dd dir="auto">{entry.text}</dd>
      </div>
    </dl>
  {:else}
    <p dir="auto">{entry.text}</p>
  {/if}
</article>

<style lang="scss">
  .trakt-lore-entry {
    display: flex;
    flex-direction: column;
    gap: var(--ni-6);
    overflow-wrap: anywhere;

    h4 {
      font-size: var(--font-size-title);
      line-height: 1.25;
      hyphens: auto;
      hyphenate-limit-chars: 14 6 6;
    }

    p,
    dd {
      margin: 0;
      line-height: 1.55;
      text-wrap: pretty;
    }

    .entry-sides {
      display: grid;
      grid-template-columns: repeat(
        auto-fit,
        minmax(min(var(--ni-240), 100%), 1fr)
      );
      gap: var(--gap-m);
      margin: var(--ni-4) 0 0;

      dt {
        margin-block-end: var(--ni-2);
        font-size: var(--font-size-text);
        font-weight: 600;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--color-text-secondary);
      }

      .entry-source {
        color: var(--color-text-secondary);
      }
    }

    &[data-variant="readings"] {
      padding: var(--gap-m);
      border-radius: var(--border-radius-l);
      background: var(--color-card-background);
      box-shadow: var(--shadow-floating);
    }

    &[data-variant="timeline"] {
      position: relative;
      padding-inline-start: var(--ni-24);

      &::before {
        content: "";
        position: absolute;
        inset-block-start: var(--ni-6);
        inset-inline-start: var(--ni-2);
        width: var(--ni-8);
        height: var(--ni-8);
        border-radius: 50%;
        background: var(--color-text-emphasis);
      }
    }
  }
</style>
