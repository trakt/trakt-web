<script lang="ts">
  import { page } from "$app/state";
  import Button from "$lib/components/buttons/Button.svelte";
  import ArrowLeftIcon from "$lib/components/icons/ArrowLeftIcon.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import { m } from "$lib/features/i18n/messages";
  import { parseVipParams } from "./utils/parseVipParams";

  const { track } = useTrack(AnalyticsEvent.VipReturn);

  const params = $derived(parseVipParams(page.url));
  const isVisible = $derived(params.checkout === "confirmed");
</script>

{#if isVisible}
  <div class="trakt-vip-return-card">
    <div class="return-copy">
      <h2>{m.header_vip_welcome()} <span aria-hidden="true">🎉</span></h2>
      <p>
        {params.from ? m.text_vip_welcome_return() : m.text_vip_welcome()}
      </p>
    </div>

    {#if params.from}
      <div class="return-action">
        <Button
          size="small"
          label={m.button_label_vip_return()}
          color="custom"
          variant="primary"
          style="flat"
          text="uppercase"
          href={params.from}
          onclick={() => track({ source: params.source })}
        >
          {m.button_text_vip_return()}
          {#snippet icon()}
            <ArrowLeftIcon />
          {/snippet}
        </Button>
      </div>
    {/if}
  </div>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-vip-return-card {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--gap-l);

    width: 100%;
    max-width: var(--ni-768);

    @include vip-glow-card;

    border-radius: var(--border-radius-xxl);

    padding: var(--ni-24);
    box-sizing: border-box;

    @include for-tablet-sm-and-below {
      padding: var(--ni-18);
    }
  }

  .return-copy {
    flex: 1 1 var(--ni-280);

    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);

    h2 {
      font-size: var(--font-size-title);
    }

    p {
      margin: 0;
      font-size: var(--font-size-text);
      color: var(--color-text-secondary);
    }
  }

  .return-action {
    margin: 0 auto;

    :global(.trakt-button) {
      --color-background-custom: var(--purple-500);
      --color-foreground-custom: var(--shade-10);
    }
  }
</style>
