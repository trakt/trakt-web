<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import { useVipUpsell } from "$lib/features/upsell/useVipUpsell";
  import { useVipHref } from "$lib/features/upsell/useVipHref";

  const vipHref = useVipHref();

  const { trackClick } = useVipUpsell(() => "footer");
</script>

<div>
  <Link
    color="inherit"
    underline="none"
    href={vipHref("footer")}
    onclick={trackClick}
  >
    <span class="bold">VIP</span>
  </Link>
</div>
