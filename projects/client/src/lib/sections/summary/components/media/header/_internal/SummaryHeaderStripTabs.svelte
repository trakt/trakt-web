<script lang="ts">
  import { Tabs } from "bits-ui";
  import type { Snippet } from "svelte";
  import CaretRightIcon from "$lib/components/icons/CaretRightIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { StripTab } from "./StripTab.ts";

  /*
    The phone's Social / Trivia / Progress as tabs instead of a stack: one
    section open at a time under a caps tab row, with the open section's
    chevron at the far end opening its drawer.
  */
  const {
    tabs,
    initial,
    panel,
  }: {
    tabs: ReadonlyArray<StripTab>;
    /* Opens first when it has content; otherwise the first tab does. */
    initial: string;
    panel: Snippet<[string]>;
  } = $props();

  let selected = $state<string | null>(null);

  const active = $derived(
    [selected, initial].find((value) => tabs.some((tab) => tab.value === value)) ??
      tabs.at(0)?.value ??
      "",
  );
  const activeTab = $derived(tabs.find((tab) => tab.value === active));
</script>

<Tabs.Root
  class="trakt-strip-tabs"
  value={active}
  onValueChange={(next) => (selected = next)}
>
  <div class="strip-tabs-bar">
    <Tabs.List class="strip-tabs-list" aria-label={m.label_strip_tabs()}>
      {#each tabs as tab (tab.value)}
        <Tabs.Trigger class="strip-tab" value={tab.value}>
          {tab.label}
          {#if tab.badge}
            {@render tab.badge()}
          {/if}
        </Tabs.Trigger>
      {/each}
    </Tabs.List>

    {#if activeTab}
      <span class="strip-tabs-open">
        <Link
          href={activeTab.link.href}
          noscroll={activeTab.link.noscroll}
          replacestate={activeTab.link.replacestate}
          label={activeTab.link.label}
          color="inherit"
        >
          <span class="strip-tabs-caret" aria-hidden="true">
            <CaretRightIcon />
          </span>
        </Link>
      </span>
    {/if}
  </div>

  <Tabs.Content value={active} class="strip-tab-panel">
    {@render panel(active)}
  </Tabs.Content>
</Tabs.Root>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  :global(.trakt-strip-tabs) {
    display: flex;
    flex-direction: column;
    gap: var(--ni-16);

    width: 100%;
    min-width: 0;
  }

  .strip-tabs-bar {
    display: flex;
    align-items: stretch;
    justify-content: space-between;
    gap: 0.5rem;

    border-bottom: var(--ni-1) solid
      color-mix(in srgb, var(--color-foreground) 8%, transparent);
  }

  :global(.strip-tabs-list) {
    display: flex;
    gap: var(--ni-20);
    min-width: 0;
  }

  /* Sized on the element: the global sheet sets bare text to 14px. */
  :global(.strip-tab) {
    position: relative;

    display: inline-flex;
    align-items: center;
    /* 8px to a badge; --ni-8 is 6px. */
    gap: calc(var(--ni-4) * 2);

    min-height: var(--ni-44);
    padding: 0;
    border: 0;
    background: none;

    font-family: inherit;
    font-size: 0.8125rem;
    font-weight: 700;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    white-space: nowrap;
    color: var(--shade-500);
    cursor: pointer;

    transition: color var(--transition-increment) ease-out;

    @include for-mouse {
      &:hover {
        color: var(--color-text-primary);
      }
    }
  }

  :global(.strip-tab[data-state="active"]) {
    color: var(--color-text-primary);
  }

  :global(.strip-tab[data-state="active"]::after) {
    content: "";
    position: absolute;
    inset-inline: 0;
    bottom: calc(-1 * var(--ni-1));
    height: var(--ni-2);
    border-radius: var(--border-radius-pill);
    background-color: var(--color-text-primary);
  }

  .strip-tabs-open {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: flex-end;

    min-width: var(--ni-44);
    min-height: var(--ni-44);

    :global(a) {
      display: flex;
      align-items: center;
      justify-content: flex-end;

      min-width: var(--ni-44);
      min-height: var(--ni-44);
    }
  }

  .strip-tabs-caret {
    display: inline-flex;
    font-size: var(--font-size-text);
    opacity: 0.55;

    :global(svg) {
      height: 1em;
      width: auto;
    }
  }

  :global(.strip-tab-panel) {
    min-width: 0;
  }
</style>
