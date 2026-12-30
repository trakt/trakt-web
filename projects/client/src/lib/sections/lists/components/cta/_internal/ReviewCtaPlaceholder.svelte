<script lang="ts">
  import { page } from "$app/state";
  import Button from "$lib/components/buttons/Button.svelte";
  import ReplyIcon from "$lib/components/icons/ReplyIcon.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import { useAuth } from "$lib/features/auth/stores/useAuth.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import { DpadNavigationType } from "$lib/features/navigation/models/DpadNavigationType.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import type { CtaItemIntl } from "../CtaItemIntl";
  import type { ReviewCta } from "../models/Cta";
  import CtaListCard from "./CtaListCard.svelte";

  const { intl, cta }: { intl: CtaItemIntl; cta: ReviewCta } = $props();

  const { login } = useAuth();
  const { track } = useTrack(AnalyticsEvent.Cta);

  const buttonProps = {
    color: "purple",
    style: "outline",
    size: "small",
    alignment: "centered",
    navigationType: DpadNavigationType.Item,
  } as const;

  const addReview = () => {
    track({ type: cta.type });
    cta.action.onClick();
  };

  const joinTrakt = () =>
    login("reviews", { returnTo: `${page.url.pathname}${page.url.search}` });
</script>

{#snippet reviewIcon()}
  <ReplyIcon />
{/snippet}

<CtaListCard variant="review" src={cta.cover}>
  <div class="trakt-review-cta">
    <div class="review-cta-text">
      <h3>{intl.text({ cta })}</h3>
      <p class="secondary">{cta.status}</p>
    </div>

    <RenderFor audience="authenticated">
      <Button
        {...buttonProps}
        label={m.button_label_add_comment()}
        icon={reviewIcon}
        onclick={addReview}
      >
        {m.button_text_add_review()}
      </Button>
    </RenderFor>
    <RenderFor audience="public">
      <Button
        {...buttonProps}
        label={m.button_label_join_trakt()}
        onclick={joinTrakt}
      >
        {m.button_text_join_trakt()}
      </Button>
    </RenderFor>
  </div>
</CtaListCard>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-review-cta {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: var(--gap-m);

    height: 100%;
    padding-inline-start: var(--gap-xl);

    @include for-mobile {
      --width-cta-button: 100%;

      justify-content: space-between;
      padding-inline-start: 0;
    }
  }

  .review-cta-text {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xxs);
  }
</style>
