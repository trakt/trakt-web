<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import { useQuery } from "$lib/features/query/useQuery.ts";
  import { useVipHref } from "$lib/features/upsell/useVipHref";
  import { useVipUpsell } from "$lib/features/upsell/useVipUpsell.ts";
  import { nudgeQuery } from "$lib/requests/vip/nudgeQuery.ts";
  import CreditCardIcon from "$lib/components/icons/CreditCardIcon.svelte";
  import { getMonthKey } from "$lib/utils/date/getMonthKey.ts";
  import BannerCard from "../_internal/BannerCard.svelte";
  import BannerCta from "../_internal/BannerCta.svelte";
  import { useBannerDismissal } from "../useBannerDismissal.ts";

  const vipHref = useVipHref();
  const nudge = useQuery(nudgeQuery());
  const { isDismissed, dismiss } = useBannerDismissal(
    "vip-payment-failed",
    getMonthKey(new Date()),
  );
  const { trackClick, trackImpression } = useVipUpsell(() => "payment-failed");
</script>

{#if $nudge.data?.type === "payment_failed" && !$isDismissed}
  <BannerCard
    closeLabel={m.button_label_close()}
    onClose={dismiss}
    onRender={trackImpression}
  >
    {#snippet icon()}
      <CreditCardIcon />
    {/snippet}

    <p class="bold">{m.header_vip_payment_failed_banner()}</p>
    <p class="small secondary">{m.text_vip_payment_failed_banner()}</p>

    {#snippet cta()}
      <BannerCta
        href={vipHref("payment-failed")}
        label={m.button_label_vip_update_card()}
        onclick={trackClick}
      >
        {m.button_text_vip_update_card()}
      </BannerCta>
    {/snippet}
  </BannerCard>
{/if}
