<script lang="ts">
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import SearchIcon from "$lib/components/icons/SearchIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import DiscoverToggles from "$lib/sections/discover/DiscoverToggles.svelte";
  import FilterButton from "$lib/sections/navbar/components/filter/FilterButton.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";

  const { layout }: { layout: "tablet" | "phone" } = $props();
</script>

<header class="trakt-history-compact-header" data-layout={layout}>
  <div class="history-compact-title">
    {#if layout === "tablet"}
      <span class="history-compact-kicker secondary bold">
        {m.text_history_kicker()}
      </span>
    {/if}
    <h1>{m.list_title_history()}</h1>
  </div>

  {#if layout === "tablet"}
    <div class="history-compact-toggles">
      <DiscoverToggles />
    </div>
  {/if}

  <div class="history-compact-actions">
    <ActionButton
      label={m.button_label_search()}
      style="ghost"
      href={UrlBuilder.search()}
    >
      <SearchIcon />
    </ActionButton>
    <FilterButton isDisabled={false} />
  </div>

  {#if layout === "phone"}
    <div class="history-compact-toggles">
      <DiscoverToggles fill />
    </div>
  {/if}
</header>

<style lang="scss">
  .trakt-history-compact-header {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--gap-s);

    min-width: 0;
  }

  .history-compact-title {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-width: 0;

    h1 {
      margin: 0;

      font-size: var(--ni-40);
      font-weight: 800;
      line-height: 1.1;
      letter-spacing: -0.02em;
    }
  }

  .history-compact-kicker {
    font-size: var(--font-size-text-small);
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  .history-compact-actions {
    display: flex;
    align-items: center;
    gap: var(--gap-xs);
  }

  .trakt-history-compact-header[data-layout="tablet"] {
    flex-wrap: nowrap;

    .history-compact-title {
      flex: none;
    }

    .history-compact-toggles {
      margin-inline-start: auto;
    }
  }

  .trakt-history-compact-header[data-layout="phone"] {
    h1 {
      font-size: var(--ni-30);
    }

    .history-compact-toggles {
      flex-basis: 100%;
    }
  }
</style>
