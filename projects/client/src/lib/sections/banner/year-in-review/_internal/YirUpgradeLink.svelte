<script lang="ts">
  import type { Promotion } from "$lib/features/promotions/models/Promotion";
  import { toPromotionUpsellSource } from "$lib/features/upsell/toPromotionUpsellSource";
  import BannerLink from "../../_internal/BannerLink.svelte";
  import { useVipHref } from "$lib/features/upsell/useVipHref";

  const vipHref = useVipHref();

  const { promotion, startDate }: { promotion: Promotion; startDate: Date } =
    $props();

  const year = $derived(startDate.getFullYear());
  const upsellSource = $derived(toPromotionUpsellSource(promotion));
</script>

<BannerLink href={vipHref(upsellSource)} {upsellSource}>
  Get VIP & reveal your {year}
</BannerLink>
