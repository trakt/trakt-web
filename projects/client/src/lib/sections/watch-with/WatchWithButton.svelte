<script lang="ts">
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import FriendsIcon from "$lib/components/icons/FriendsIcon.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import RenderForFeature from "$lib/guards/RenderForFeature.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";

  const { track } = useTrack(AnalyticsEvent.WatchWithOpen);
</script>

<RenderForFeature flag={FeatureFlag.WatchWith}>
  {#snippet enabled()}
    <ActionButton
      style="ghost"
      href={UrlBuilder.watchWith()}
      label={m.button_label_watch_with()}
      onclick={() => track({ source: "watchlist" })}
    >
      <FriendsIcon />
    </ActionButton>
  {/snippet}
</RenderForFeature>
