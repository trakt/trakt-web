<script lang="ts">
  import CaretLeftIcon from "$lib/components/icons/CaretLeftIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import type { HistorySyncInfo } from "./HistorySyncInfo.ts";

  const { info }: { info: HistorySyncInfo } = $props();
</script>

<div class="trakt-history-sync-notice">
  <Link
    href={info.back.href}
    label={info.back.label}
    color="inherit"
    underline="none"
  >
    <span class="history-sync-back">
      <CaretLeftIcon />
      <span>{info.back.label}</span>
    </span>
  </Link>
  {#if info.metaInfo}
    <span class="history-sync-meta secondary bold">{info.metaInfo}</span>
  {/if}
</div>

<style lang="scss">
  .trakt-history-sync-notice {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--gap-xs) var(--gap-m);
  }

  .history-sync-back {
    display: inline-flex;
    align-items: center;
    gap: var(--gap-micro);

    min-height: var(--ni-44);

    font-weight: 700;
  }
</style>
