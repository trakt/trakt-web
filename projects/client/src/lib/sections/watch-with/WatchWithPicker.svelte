<script lang="ts">
  import { goto } from "$app/navigation";
  import DrawerSearchInput from "$lib/components/drawer/DrawerSearchInput.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { UserProfile } from "$lib/requests/models/UserProfile.ts";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia.ts";
  import { toUserSlug } from "$lib/utils/profile/toUserSlug.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import { MAX_WATCH_WITH_FRIENDS } from "./_internal/MAX_WATCH_WITH_FRIENDS.ts";
  import { toRecentFirst } from "./_internal/toRecentFirst.ts";
  import WatchWithFriendsMessage from "./_internal/WatchWithFriendsMessage.svelte";
  import WatchWithPickerRow from "./_internal/WatchWithPickerRow.svelte";
  import WatchWithPickerRowSkeleton from "./_internal/WatchWithPickerRowSkeleton.svelte";
  import { useWatchWithGroup } from "./useWatchWithGroup.ts";

  const {
    recentIds,
    isLoadingRecent,
  }: { recentIds: ReadonlyArray<number>; isLoadingRecent: boolean } = $props();

  const SKELETON_COUNT = 6;
  const SEARCH_THRESHOLD = 8;

  const { friends, state: friendsState, group } = useWatchWithGroup();
  const isSplit = useMedia(WellKnownMediaQuery.desktop);
  const { track: trackFind } = useTrack(AnalyticsEvent.WatchWithFind);

  let query = $state("");

  const status = $derived($friendsState?.status ?? "loading");
  const isLoading = $derived(status === "loading" || isLoadingRecent);
  const hasNobody = $derived(status === "ready" && $friends.length === 0);

  const members = $derived($group?.members ?? []);
  const count = $derived(
    (isLoading ? $group?.slugs : members)?.length ?? 0,
  );
  const isFull = $derived(count >= MAX_WATCH_WITH_FRIENDS);

  const isSearchable = $derived($friends.length > SEARCH_THRESHOLD);
  const term = $derived(query.trim().toLocaleLowerCase());
  const shown = $derived(
    toRecentFirst($friends, recentIds).filter(({ name, username }) =>
      `${name.full} ${username}`.toLocaleLowerCase().includes(term),
    ),
  );

  const hint = $derived.by(() => {
    const limit = MAX_WATCH_WITH_FRIENDS;

    if (count === 0) return m.text_watch_with_pick_prompt({ limit });

    if (isFull) return m.text_watch_with_picked_full({ count, limit });

    return m.text_watch_with_picked({ count, limit });
  });

  const toggle = (friend: UserProfile) => {
    const slug = toUserSlug(friend);
    const slugs = members.map(toUserSlug);
    const next = slugs.includes(slug)
      ? slugs.filter((other) => other !== slug)
      : [...slugs.slice(0, MAX_WATCH_WITH_FRIENDS - 1), slug];

    if ($isSplit && next.includes(slug)) {
      trackFind({ friends: String(next.length) });
    }

    goto(
      UrlBuilder.social.watchWith({
        [$isSplit ? "with" : "picked"]: next,
        type: $group?.type,
      }),
      { replaceState: true, noScroll: true, keepFocus: true },
    );
  };
</script>

<div class="trakt-watch-with-picker">
  {#if status === "error" || hasNobody}
    {#if !$isSplit}
      <WatchWithFriendsMessage
        onRetry={hasNobody ? undefined : () => $friendsState?.retry()}
      />
    {/if}
  {:else}
    <p class="small secondary picker-hint" role="status">{hint}</p>

    {#if isLoading}
      <ul class="picker-list" aria-hidden="true">
        {#each { length: SKELETON_COUNT }, index (index)}
          <li><WatchWithPickerRowSkeleton /></li>
        {/each}
      </ul>
    {:else}
    {#if isSearchable}
      <DrawerSearchInput
        bind:value={query}
        label={m.input_label_watch_with_search()}
        placeholder={m.input_label_watch_with_search()}
      />
    {/if}

    {#if shown.length === 0}
      <p class="secondary picker-no-matches" role="status">
        {m.text_watch_with_no_matches()}
      </p>
    {:else}
      <ul class="picker-list" aria-label={m.label_watch_with_friends()}>
        {#each shown as friend (friend.id)}
          {@const isSelected = members.includes(friend)}
          <li>
            <WatchWithPickerRow
              {friend}
              {isSelected}
              onToggle={() => toggle(friend)}
            />
          </li>
        {/each}
      </ul>
    {/if}
    {/if}
  {/if}
</div>

<style>
  .trakt-watch-with-picker {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);

    .picker-hint {
      padding-inline: var(--ni-12);
    }

    .picker-list {
      display: flex;
      flex-direction: column;
      gap: var(--gap-xxs);

      margin: 0;
      padding: 0;
      list-style: none;
    }

    .picker-no-matches {
      padding-block: var(--ni-24);
      text-align: center;
    }
  }
</style>
