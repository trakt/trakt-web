<script lang="ts">
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import Button from "$lib/components/buttons/Button.svelte";
  import WatchNowIcon from "$lib/components/icons/WatchNowIcon.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { UserProfile } from "$lib/requests/models/UserProfile.ts";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName.ts";
  import { toUserSlug } from "$lib/utils/profile/toUserSlug.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import { useWatchWith } from "./useWatchWith.ts";

  const {
    friend,
    variant = "text",
  }: { friend: UserProfile; variant?: "text" | "icon" } = $props();

  const { isActive } = useWatchWith();
  const { track } = useTrack(AnalyticsEvent.WatchWithOpen);

  const href = $derived(
    UrlBuilder.social.watchWith({ with: [toUserSlug(friend)] }),
  );
  const label = $derived(
    m.button_label_watch_with_friend({ name: toDisplayableName(friend) }),
  );
  const onclick = () => track({ source: "thread" });
</script>

{#if $isActive && variant === "icon"}
  <ActionButton style="ghost" {href} {label} {onclick}>
    <WatchNowIcon />
  </ActionButton>
{:else if $isActive}
  <Button
    {href}
    {label}
    color="purple"
    style="outline"
    size="small"
    text="none"
    {onclick}
  >
    {m.tab_text_social_watch_with()}
  </Button>
{/if}
