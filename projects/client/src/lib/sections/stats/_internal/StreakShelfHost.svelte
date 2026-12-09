<script lang="ts">
  import type { DiscoverMode } from "$lib/features/filters/models/DiscoverMode.ts";
  import { iffy } from "$lib/utils/function/iffy.ts";
  import type { Observable } from "rxjs";
  import StreakShelf from "./StreakShelf.svelte";
  import type { StreakShelfProps } from "./StreakShelfProps.ts";
  import { toStreakShelfDays } from "./toStreakShelfDays.ts";
  import { useStreakWeekItems } from "./useStreakWeekItems.ts";

  type StreakShelfHostProps = Omit<StreakShelfProps, "days"> & {
    mode: Observable<DiscoverMode>;
  };

  const { mode, week, ...rest }: StreakShelfHostProps = $props();

  const { entries, isLoading } = useStreakWeekItems(iffy(() => mode));

  const days = $derived(toStreakShelfDays({ week, entries: $entries }));
</script>

{#if $isLoading}
  <div class="trakt-streak-shelf-skeleton"></div>
{:else}
  <StreakShelf {week} {days} {...rest} />
{/if}

<style lang="scss">
  .trakt-streak-shelf-skeleton {
    min-height: calc(108 * var(--ni-1));
    border-radius: var(--border-radius-xl);
    background-color: var(--color-segmented-track-background);
    box-shadow: inset 0 0 0 var(--border-thickness-xxs)
      var(--color-segmented-track-border);

    @container streak-card (max-width: 849px) {
      min-height: var(--ni-160);
    }
  }
</style>
