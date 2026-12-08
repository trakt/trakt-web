<script lang="ts" generics="T">
  import * as m from "$lib/features/i18n/messages.ts";

  import MoreButton from "$lib/components/buttons/more/MoreButton.svelte";
  import { MoreButtonIntlProvider } from "$lib/components/buttons/more/MoreButtonIntlProvider";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import { writable } from "$lib/utils/store/WritableSubject.ts";
  import type { Snippet } from "svelte";

  const maxItems = 2;

  type CollapsableValuesProps<T> = {
    category: string;
    value: Snippet<[T]>;
    values: T[];
  } & ChildrenProps;

  const { category, values, value, children }: CollapsableValuesProps<T> =
    $props();

  const displayableValues = $derived(values.slice(0, maxItems));
  const omittedValues = $derived(values.slice(maxItems));

  const expanded = writable(false);
</script>

<div class="trakt-collapsable-values">
  <div class="trakt-summary-details-grid-header">
    {@render children()}
  </div>
  <div class="trakt-collapsable-values-content">
    {#each displayableValues as v, index (index)}
      <div class="trakt-displayable-value">
        {@render value(v)}

        {#if omittedValues.length > 0 && index === maxItems - 1}
          <RenderFor audience="all">
            <MoreButton
              i18n={MoreButtonIntlProvider}
              label="{m.button_label_expand_category({ category })}}"
              count={omittedValues.length}
              onExpand={() => expanded.set(true)}
              onCollapse={() => expanded.set(false)}
            />
          </RenderFor>
        {/if}
      </div>
    {/each}

    {#if omittedValues.length > 0}
      <div
        class="trakt-collapsable-values-content"
        class:is-hidden={!$expanded}
      >
        {#each omittedValues as v, index (index)}
          <div class="trakt-displayable-value">
            {@render value(v)}
          </div>
        {/each}
      </div>
    {/if}
  </div>
</div>

<style>
  .trakt-collapsable-values,
  .trakt-collapsable-values-content {
    display: flex;
    flex-direction: column;
    min-width: 0;

    gap: var(--gap-xxs);
  }

  .trakt-collapsable-values-content {
    .is-hidden {
      display: none;
    }
  }

  .trakt-displayable-value {
    display: grid;
    grid-template-columns: 1fr auto;

    gap: var(--gap-xxs);

    min-height: var(--ni-18);

    :global(.trakt-link) {
      min-width: 0;
    }
  }
</style>
