<script lang="ts">
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag";
  import { useFeatureFlag } from "$lib/features/feature-flag/useFeatureFlag";
  import { useIsMe } from "$lib/features/auth/stores/useIsMe";
  import type { DiscoverMode } from "$lib/features/filters/models/DiscoverMode";
  import DrilledMediaList from "../drilldown/DrilledMediaList.svelte";
  import { useFavoritesList } from "../stores/useFavoritesList";
  import SortValue from "../user/_internal/SortValue.svelte";
  import type { ListSortProps } from "../user/models/ListSortProps";
  import { useSort } from "../user/useSort";
  import FavoriteMediaItem from "./_internal/FavoriteMediaItem.svelte";
  import FavoritesGroupLabel from "./_internal/FavoritesGroupLabel.svelte";

  type FavoritesProps = {
    slug: string;
    mode: DiscoverMode;
  } & ListSortProps;

  const { slug, mode, sortBy, sortHow }: FavoritesProps = $props();

  const { isMe } = $derived(useIsMe(slug));
  const sort = $derived(useSort(sortBy));

  const { isEnabled } = useFeatureFlag();
  const isSeeAll3 = isEnabled(FeatureFlag.SeeAll3);
</script>

{#snippet groupLabel(label: string, count: number)}
  <FavoritesGroupLabel {label} {count} />
{/snippet}

<DrilledMediaList
  id="favorites-list-paginated-{mode}-{slug}"
  type={mode}
  useList={(params) =>
    useFavoritesList({
      ...params,
      slug,
      sortBy,
      sortHow,
    })}
  groupBy={sort.groupBy}
  groupHeader={$isSeeAll3 ? groupLabel : undefined}
  groupHeaderAlign={$isSeeAll3 ? "start" : "center"}
>
  {#snippet item(media)}
    {#snippet sortTag()}
      <SortValue item={media} {sortBy} />
    {/snippet}

    <FavoriteMediaItem
      {media}
      {mode}
      isActionable={$isMe}
      style="summary"
      sortTag={sort.toTag(sortTag)}
    />
  {/snippet}
</DrilledMediaList>
