<script lang="ts">
  import { goto } from "$app/navigation";
  import Button from "$lib/components/buttons/Button.svelte";
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import { useUser } from "$lib/features/auth/stores/useUser.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { MediaType } from "$lib/requests/models/MediaType.ts";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import { map } from "rxjs";
  import { MAX_WATCH_WITH_FRIENDS } from "./_internal/MAX_WATCH_WITH_FRIENDS.ts";
  import { settleGroup } from "./_internal/settleGroup.ts";
  import { toHeaderName } from "./_internal/toHeaderName.ts";
  import { toShortName } from "$lib/utils/profile/toShortName.ts";
  import { toWatchWithRequest } from "./_internal/toWatchWithRequest.ts";
  import WatchWithAvatars from "./_internal/WatchWithAvatars.svelte";
  import WatchWithFriendsMessage from "./_internal/WatchWithFriendsMessage.svelte";
  import WatchWithMessage from "./_internal/WatchWithMessage.svelte";
  import WatchWithResultsSkeleton from "./_internal/WatchWithResultsSkeleton.svelte";
  import WatchWithStage from "./_internal/WatchWithStage.svelte";
  import WatchWithTypeToggle from "./_internal/WatchWithTypeToggle.svelte";
  import { useWatchWithGroup } from "./useWatchWithGroup.ts";

  const { friends, state: friendsState, group } = useWatchWithGroup();
  const { user } = useUser();
  const isSplit = useMedia(WellKnownMediaQuery.desktop);

  const settledMembers = group.pipe(
    map(({ members }) => members),
    settleGroup(),
  );

  const status = $derived($friendsState?.status ?? "loading");
  const members = $derived($group?.members ?? []);
  const hasNobody = $derived(status === "ready" && $friends.length === 0);
  const pickerHref = $derived(
    UrlBuilder.social.watchWith({ picked: $group?.slugs, type: $group?.type }),
  );

  const setType = (type?: MediaType) =>
    goto(UrlBuilder.social.watchWith({ with: $group?.slugs, type }), {
      replaceState: true,
      noScroll: true,
      keepFocus: true,
    });
</script>

<div class="trakt-watch-with-detail">
  {#if status === "error" || hasNobody}
    <WatchWithFriendsMessage
      onRetry={hasNobody ? undefined : () => $friendsState?.retry()}
    />
  {:else if !$group?.hasResults}
    <WatchWithMessage
      title={m.header_watch_with()}
      description={m.text_watch_with_intro({
        limit: MAX_WATCH_WITH_FRIENDS,
      })}
    >
      {#snippet mark()}
        <WatchWithAvatars
          users={[$user]}
          size="large"
          openSeats={MAX_WATCH_WITH_FRIENDS}
        />
      {/snippet}
    </WatchWithMessage>
  {:else if status === "ready" && !$group.isEveryoneFound}
    <WatchWithMessage
      title={m.header_watch_with_not_friends()}
      description={m.text_watch_with_not_friends()}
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
  {:else}
    <header class="detail-header">
      {#if status === "ready"}
        <WatchWithAvatars users={[$user, ...members]} />
      {:else}
        <div class="avatars-skeleton" aria-hidden="true">
          {#each { length: $group.slugs.length + 1 }, index (index)}
            <Skeleton width="var(--ni-44)" height="var(--ni-44)" radius="50%" />
          {/each}
        </div>
      {/if}

      {#if $isSplit}
        <h2 class="ellipsis" data-hj-suppress data-sentry-mask>
          {#if status === "ready"}
            {toHeaderName(members.map((friend) => toShortName(friend, members)))}
          {/if}
        </h2>
      {/if}

      <WatchWithTypeToggle type={$group.type} onChange={setType} />
    </header>

    {#if status === "ready" && $settledMembers?.length}
      <WatchWithStage
        wantedKey={toWatchWithRequest({ friends: members, type: $group.type })
          .key}
        request={toWatchWithRequest({
          friends: $settledMembers,
          type: $group.type,
        })}
        {pickerHref}
      />
    {:else}
      <WatchWithResultsSkeleton />
    {/if}
  {/if}
</div>

<style>
  .trakt-watch-with-detail {
    container: watch-with / inline-size;
    --watch-with-poster-width: clamp(
      var(--ni-96),
      calc(100vw - 16rem),
      var(--ni-132)
    );
    --watch-with-hero-height: clamp(14rem, 32dvh, 20rem);

    display: flex;
    flex-direction: column;
    gap: var(--gap-m);
    max-width: 72rem;
    min-height: 100%;

    .detail-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--gap-s);

      min-height: var(--ni-52);

      h2 {
        flex: 1;
        min-width: 0;
      }
    }

    .avatars-skeleton {
      display: flex;

      :global(.trakt-skeleton + .trakt-skeleton) {
        margin-inline-start: calc(-1 * var(--ni-12));
      }
    }
  }
</style>
