<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { UserProfile } from "$lib/requests/models/UserProfile.ts";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName.ts";
  import { toUserSlug } from "$lib/utils/profile/toUserSlug.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import { useWatchWith } from "./useWatchWith.ts";

  const { friend }: { friend: UserProfile } = $props();

  const { isActive } = useWatchWith();
  const { track } = useTrack(AnalyticsEvent.WatchWithOpen);
</script>

{#if $isActive}
  <Button
    href={UrlBuilder.social.watchWith({ with: [toUserSlug(friend)] })}
    label={m.button_label_watch_with_friend({
      name: toDisplayableName(friend),
    })}
    color="purple"
    style="outline"
    size="small"
    text="none"
    onclick={() => track({ source: "thread" })}
  >
    {m.tab_text_social_watch_with()}
  </Button>
{/if}
