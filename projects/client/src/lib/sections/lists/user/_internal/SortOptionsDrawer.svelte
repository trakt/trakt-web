<script
  lang="ts"
  generics="T extends SortBy | UpNextSortBy | UserListsSortBy"
>
  import Drawer from "$lib/components/drawer/Drawer.svelte";
  import DropdownGroup from "$lib/components/dropdown/DropdownGroup.svelte";
  import DropdownItem from "$lib/components/dropdown/DropdownItem.svelte";
  import ReorderIcon from "$lib/components/icons/ReorderIcon.svelte";
  import SortDirectionIcon from "$lib/components/icons/SortDirectionIcon.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import { m } from "$lib/features/i18n/messages";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import type { UserListsSortBy } from "$lib/requests/models/UserListsSortBy.ts";
  import type { UpNextSortBy } from "$lib/sections/lists/progress/UpNextSortBy";
  import type { ListUrlBuilder } from "../models/ListUrlBuilder";
  import type { SortBy } from "../models/SortBy";
  import type { SortDirection } from "../models/SortDirection";
  import type { Sorting } from "../models/Sorting";
  import SortIcon from "../SortIcon.svelte";
  import LockedSortItem from "./LockedSortItem.svelte";
  import { isVipPickSort } from "./isVipPickSort.ts";

  const {
    options,
    lockedOptions = [],
    onClose,
    current,
    urlBuilder,
    directionFor,
  }: {
    options: Sorting<T>[];
    lockedOptions?: Sorting<T>[];
    onClose: () => void;
    current: { sortHow: SortDirection; sorting: Sorting<T> };
    urlBuilder: ListUrlBuilder<T>;
    directionFor?: (value: T | undefined) => SortDirection;
  } = $props();

  const { track } = useTrack(AnalyticsEvent.ListSort);

  const reversedDirection = $derived(
    current.sortHow === "asc" ? "desc" : "asc",
  );
  const usesWatchlistDirectionDefaults = $derived(
    options.some((option) => option.value === "rank"),
  );

  function sortHowForOption(optionValue: T | undefined): SortDirection {
    if (isVipPickSort(optionValue)) {
      return "desc";
    }

    if (optionValue === current.sorting.value) {
      return reversedDirection;
    }

    if (directionFor) {
      return directionFor(optionValue);
    }

    if (!usesWatchlistDirectionDefaults) {
      return current.sortHow;
    }

    return optionValue === "rank" || optionValue === "title"
      ? "asc"
      : "desc";
  }
</script>

<Drawer {onClose} size="auto" title={m.drawer_title_sort()}>
  <DropdownGroup>
    {#each options as option (option.value ?? "default")}
      {@const description = option.description?.(current.sortHow)}

      {#snippet icon()}
        {#if option.value}
          <SortIcon sortBy={option.value} />
        {:else}
          <ReorderIcon />
        {/if}
      {/snippet}

      {#snippet end()}
        <SortDirectionIcon direction={current.sortHow} />
      {/snippet}

      {#snippet subtitle()}
        {description}
      {/snippet}

      <DropdownItem
        replacestate
        href={`${urlBuilder({ sortHow: sortHowForOption(option.value), sortBy: option.value })}`}
        label={option.label()}
        selected={option.value === current.sorting.value}
        {icon}
        subtitle={description ? subtitle : undefined}
        end={option.value === current.sorting.value ? end : undefined}
        onclick={() => {
          track({
            sortBy: option.value ?? "default",
            sortHow: sortHowForOption(option.value),
          });
        }}
      >
        {option.text()}
      </DropdownItem>
    {/each}

    <RenderFor audience="free">
      {#each lockedOptions as option (option.value)}
        <LockedSortItem {option} />
      {/each}
    </RenderFor>
  </DropdownGroup>
</Drawer>
