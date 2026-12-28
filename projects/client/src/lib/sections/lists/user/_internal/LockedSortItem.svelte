<script
  lang="ts"
  generics="T extends SortBy | UpNextSortBy | UserListsSortBy"
>
  import VipBadge from "$lib/components/badge/VipBadge.svelte";
  import DropdownItem from "$lib/components/dropdown/DropdownItem.svelte";
  import { m } from "$lib/features/i18n/messages";
  import { useVipHref } from "$lib/features/upsell/useVipHref.ts";
  import { useVipUpsell } from "$lib/features/upsell/useVipUpsell.ts";
  import type { UserListsSortBy } from "$lib/requests/models/UserListsSortBy.ts";
  import type { UpNextSortBy } from "$lib/sections/lists/progress/UpNextSortBy";
  import type { SortBy } from "../models/SortBy";
  import type { Sorting } from "../models/Sorting";
  import SortIcon from "../SortIcon.svelte";

  const { option }: { option: Sorting<T> } = $props();

  const source = $derived(
    option.value === "cleanup" ? "clean-up-sort" : "for-you-sort",
  );
  const vipHref = useVipHref();
  const { trackClick, trackImpression } = useVipUpsell(() => source);
</script>

{#snippet icon()}
  {#if option.value}
    <SortIcon sortBy={option.value} />
  {/if}
{/snippet}

{#snippet subtitle()}
  {option.description?.("desc")}
{/snippet}

{#snippet end()}
  <span use:trackImpression>
    <VipBadge />
  </span>
{/snippet}

<DropdownItem
  href={vipHref(source)}
  label={m.link_label_get_vip()}
  {icon}
  {subtitle}
  {end}
  onclick={trackClick}
>
  {option.text()}
</DropdownItem>
