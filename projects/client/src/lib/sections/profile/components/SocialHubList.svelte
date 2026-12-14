<script lang="ts">
  import Toggler from "$lib/components/toggles/Toggler.svelte";
  import { useToggler } from "$lib/components/toggles/useToggler";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import SocialHubFriends from "./SocialHubFriends.svelte";
  import SocialHubTitles from "./SocialHubTitles.svelte";

  const { current, options, set } = useToggler("socialHub");
  const { track } = useTrack(AnalyticsEvent.SocialView);

  const changeView = (value: "friends" | "titles") => {
    if (value === $current.value) return;

    track({ view: value });
    set(value);
  };
</script>

{#snippet actions()}
  <Toggler value={$current.value} onChange={changeView} {options} />
{/snippet}

<div class="trakt-social-hub-list">
  {#if $current.value === "titles"}
    <SocialHubTitles {actions} />
  {:else}
    <SocialHubFriends {actions} />
  {/if}
</div>

<style>
  .trakt-social-hub-list {
    padding-block-start: var(--gap-xs);
  }
</style>
