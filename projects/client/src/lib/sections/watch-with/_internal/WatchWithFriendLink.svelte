<script lang="ts">
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import FriendsIcon from "$lib/components/icons/FriendsIcon.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName.ts";
  import { toUserSlug } from "$lib/utils/profile/toUserSlug.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import { useFriends } from "../useFriends.ts";

  const { slug }: { slug: string } = $props();

  const { friends } = useFriends();
  const { track } = useTrack(AnalyticsEvent.WatchWithOpen);

  const friend = $derived(
    $friends.find((candidate) => toUserSlug(candidate) === slug),
  );
</script>

{#if friend}
  <ActionButton
    style="ghost"
    href={UrlBuilder.social.watchWith({ with: [slug] })}
    label={m.button_label_watch_with_friend({
      name: toDisplayableName(friend),
    })}
    onclick={() => track({ source: "profile" })}
  >
    <FriendsIcon />
  </ActionButton>
{/if}
