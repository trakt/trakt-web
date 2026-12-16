<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import LockIcon from "$lib/components/icons/LockIcon.svelte";
  import { useUser } from "$lib/features/auth/stores/useUser";
  import * as m from "$lib/features/i18n/messages.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";

  const {
    name,
    year,
    month,
    periodName,
    canSeeOwn,
    isPrivateProfile = false,
  }: {
    name: string;
    year: number;
    month?: number;
    periodName: string;
    canSeeOwn: boolean;
    isPrivateProfile?: boolean;
  } = $props();

  const { user } = useUser();
  const ownHref = $derived(
    month === undefined
      ? UrlBuilder.users($user.slug).yearToDate(year)
      : UrlBuilder.users($user.slug).monthInReview(year, month),
  );
</script>

<div class="trakt-month-review-private">
  <span class="icon" aria-hidden="true"><LockIcon /></span>
  <h2>{m.month_review_private_title({ name, month: periodName })}</h2>
  {#if !isPrivateProfile}
    <p>
      {month === undefined
        ? m.year_review_private_body()
        : m.month_review_private_body()}
    </p>
  {/if}
  {#if canSeeOwn}
    <Button
      href={ownHref}
      label={m.month_review_private_own({ month: periodName })}
      color="purple"
    >
      {m.month_review_private_own({ month: periodName })}
    </Button>
  {/if}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-month-review-private {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--gap-m);
    padding: var(--ni-56) var(--gap-l);
    border-radius: var(--border-radius-xxl);
    text-align: center;
    background:
      radial-gradient(
        60% 80% at 50% 0%,
        var(--color-month-review-panel-glow),
        transparent 70%
      ),
      var(--color-month-review-panel);
    box-shadow: inset 0 0 0 1px
      color-mix(in srgb, var(--color-month-review-accent) 35%, transparent);

    h2 {
      margin: 0;
      max-width: 22ch;
      font-size: clamp(var(--ni-28), 4vw, var(--ni-44));
      letter-spacing: -0.03em;
      line-height: 1.05;
      text-wrap: balance;
    }

    p {
      margin: 0;
      max-width: 46ch;
      color: var(--color-text-secondary);
    }

    @include for-mobile {
      padding: var(--ni-40) var(--gap-m);
    }
  }

  .icon {
    display: grid;
    place-items: center;
    width: var(--ni-48);
    height: var(--ni-48);
    border-radius: 50%;
    color: var(--color-month-review-accent);
    background: color-mix(
      in srgb,
      var(--color-month-review-accent) 14%,
      transparent
    );

    :global(svg) {
      width: var(--ni-20);
      height: var(--ni-20);
    }
  }
</style>
