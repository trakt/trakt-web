<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import { useUser } from "$lib/features/auth/stores/useUser.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { WatchTogetherTitle } from "$lib/requests/models/WatchTogetherTitle.ts";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia.ts";
  import { iffy } from "$lib/utils/function/iffy.ts";
  import { useFriends } from "../useFriends.ts";
  import { toReasonLine } from "./toReasonLine.ts";
  import { toShortName } from "$lib/utils/profile/toShortName.ts";
  import { useWatchTogether } from "./useWatchTogether.ts";
  import WatchWithBoard from "./WatchWithBoard.svelte";
  import WatchWithHero from "./WatchWithHero.svelte";
  import WatchWithMessage from "./WatchWithMessage.svelte";
  import type { WatchWithResultsProps } from "./WatchWithResultsProps.ts";
  import WatchWithResultsSkeleton from "./WatchWithResultsSkeleton.svelte";
  import WatchWithRow from "./WatchWithRow.svelte";

  const { friends, type, pickerHref, onSettled }: WatchWithResultsProps = $props();

  const { user } = useUser();
  const isSplit = useMedia(WellKnownMediaQuery.desktop);
  const results = iffy(() =>
    useWatchTogether({ friendIds: friends.map(({ id }) => id), type }),
  );
  const { state: friendsState } = useFriends();
  const { track } = useTrack(AnalyticsEvent.WatchWithResult);

  $effect(() => {
    if ($results && $results.status !== "loading") onSettled();
  });

  const retry = () => {
    $friendsState?.retry();
    $results?.retry();
  };

  const people = $derived(
    friends.map((friend) => ({
      id: friend.id,
      name: toShortName(friend, friends),
    })),
  );

  const reasonOf = ({ onWatchlist, lovedBy, because }: WatchTogetherTitle) =>
    toReasonLine({
      viewerId: Number($user.id),
      friends: people,
      onWatchlist,
      lovedBy,
      because: because.map(({ userId, media }) => ({
        userId,
        title: media.title,
      })),
    });

  const top = $derived($results?.titles.at(0));
  const rest = $derived($results?.titles.slice(1) ?? []);
</script>

{#if $results?.status === "error"}
  <WatchWithMessage
    title={m.header_watch_with_results_error()}
    description={m.text_watch_with_error()}
  >
    {#snippet action()}
      <Button
        style="outline"
        color="purple"
        size="small"
        label={m.button_label_retry()}
        onclick={retry}
      >
        {m.button_text_retry()}
      </Button>
    {/snippet}
  </WatchWithMessage>
{:else if $results?.status === "ready" && !top}
  <WatchWithMessage
    title={m.header_watch_with_empty()}
    description={m.text_watch_with_empty()}
  >
    {#snippet action()}
      {#if !$isSplit}
        <Button
          href={pickerHref}
          style="outline"
          color="purple"
          size="small"
          label={m.button_text_watch_with_pick_friends()}
        >
          {m.button_text_watch_with_pick_friends()}
        </Button>
      {/if}
    {/snippet}
  </WatchWithMessage>
{:else if $results?.status === "ready" && top}
  <WatchWithBoard>
    <WatchWithHero
      media={top.media}
      {people}
      reason={reasonOf(top)}
      label={friends.length === 1
        ? m.text_watch_with_best_for_two()
        : m.text_watch_with_best_for_all()}
      onSelect={() => track({ position: "1", type: top.media.type })}
    />
    {#if rest.length > 0}
      <ol
        class="trakt-watch-with-ranking"
        start="2"
        aria-label={m.label_watch_with_more()}
      >
        {#each rest as title, index (title.media.key)}
          <li>
            <WatchWithRow
              media={title.media}
              reason={reasonOf(title)}
              rank={index + 2}
              onSelect={() =>
                track({
                  position: String(index + 2),
                  type: title.media.type,
                })}
            />
          </li>
        {/each}
      </ol>
    {/if}
  </WatchWithBoard>
{:else}
  <WatchWithResultsSkeleton />
{/if}

<style>
  .trakt-watch-with-ranking {
    margin: 0;
    padding: 0;
    list-style: none;

    li {
      min-width: 0;
      border-block-start: var(--border-thickness-xxs) solid var(--color-border);
    }

    @container watch-with (min-width: 44rem) {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: var(--gap-m);

      li {
        border-block-start: none;
      }
    }
  }
</style>
