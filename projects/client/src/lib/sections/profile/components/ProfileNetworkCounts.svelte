<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import { getLocale } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import { toHumanCount } from "$lib/utils/formatting/number/toHumanCount.ts";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import type { ProfileSocialListType } from "../models/ProfileSocialListType.ts";
  import { useNetworkCounts } from "../stores/useNetworkCounts.ts";
  import { useProfileSocialToggler } from "../stores/useProfileSocialToggler.ts";

  const { slug }: { slug: string } = $props();

  const { network, isLoading } = useNetworkCounts(fromRune(() => slug));
  const { followRequests, set } = $derived(useProfileSocialToggler(slug));
  const { track } = useTrack(AnalyticsEvent.Drilldown);

  const href = $derived(UrlBuilder.profile.social(slug));

  const openSocial = (type: ProfileSocialListType) => {
    track({ source: "profile-network", type });
    set(type);
  };

  const chips = $derived.by(() => {
    const locale = getLocale();
    const requestCount = $followRequests.length;

    return [
      $network?.friends != null && {
        type: "friends" as const,
        text: m.text_profile_friends_count({
          count: toHumanCount($network.friends, locale),
        }),
      },
      $network && {
        type: "followers" as const,
        text: m.text_profile_followers_count({
          count: toHumanCount($network.followers, locale),
        }),
      },
      $network && {
        type: "following" as const,
        text: m.text_profile_following_count({
          count: toHumanCount($network.following, locale),
        }),
      },
      requestCount > 0 && {
        type: "requests" as const,
        text: m.text_profile_follow_requests_count({
          count: toHumanCount(requestCount, locale),
        }),
      },
    ].filter((chip) => chip !== false && chip !== null);
  });
</script>

{#if $isLoading}
  <div class="trakt-profile-network-counts">
    {#each ["friends", "followers", "following"] as type (type)}
      <Skeleton
        width="var(--ni-88)"
        height="var(--ni-28)"
        radius="var(--border-radius-pill)"
      />
    {/each}
  </div>
{:else if chips.length > 0}
  <div class="trakt-profile-network-counts">
    {#each chips as chip (chip.type)}
      <Button
        {href}
        label={chip.text}
        style="flat"
        variant="secondary"
        color={chip.type === "requests" ? "red" : "default"}
        size="tag"
        onclick={() => openSocial(chip.type)}
      >
        {chip.text}
      </Button>
    {/each}
  </div>
{/if}

<style>
  .trakt-profile-network-counts {
    --button-tag-height: var(--ni-28);

    display: flex;
    flex-wrap: wrap;
    gap: var(--gap-xs);
  }
</style>
