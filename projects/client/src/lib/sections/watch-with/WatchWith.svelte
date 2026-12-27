<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import Button from "$lib/components/buttons/Button.svelte";
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import { useUser } from "$lib/features/auth/stores/useUser.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { MediaType } from "$lib/requests/models/MediaType.ts";
  import type { UserProfile } from "$lib/requests/models/UserProfile.ts";
  import NavbarStateSetter from "$lib/sections/navbar/NavbarStateSetter.svelte";
  import { toUserSlug } from "$lib/utils/profile/toUserSlug.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import { parseWatchWithParams } from "./_internal/parseWatchWithParams.ts";
  import { toHeaderName } from "./_internal/toHeaderName.ts";
  import { toShortName } from "./_internal/toShortName.ts";
  import WatchWithAvatars from "./_internal/WatchWithAvatars.svelte";
  import WatchWithDock from "./_internal/WatchWithDock.svelte";
  import WatchWithMessage from "./_internal/WatchWithMessage.svelte";
  import WatchWithPicker from "./_internal/WatchWithPicker.svelte";
  import WatchWithResults from "./_internal/WatchWithResults.svelte";
  import WatchWithResultsSkeleton from "./_internal/WatchWithResultsSkeleton.svelte";
  import WatchWithTypeToggle from "./_internal/WatchWithTypeToggle.svelte";
  import { useFriends } from "./useFriends.ts";

  const { friends, state: friendsState } = useFriends();
  const { user } = useUser();
  const { track: trackFind } = useTrack(AnalyticsEvent.WatchWithFind);

  const params = $derived(parseWatchWithParams(page.url.searchParams));
  const isResults = $derived(params.watching.length > 0);

  const bySlug = $derived(
    new Map($friends.map((friend) => [toUserSlug(friend), friend])),
  );
  const toFriends = (slugs: ReadonlyArray<string>) =>
    slugs.flatMap((slug) => bySlug.get(slug) ?? []);

  const watching = $derived(toFriends(params.watching));
  const picked = $derived(toFriends(params.picked));
  const isEveryoneFound = $derived(watching.length === params.watching.length);
  const pickerHref = $derived(
    UrlBuilder.watchWith({ picked: params.watching, type: params.type }),
  );

  const header = $derived.by(() => {
    if (!isResults) return { title: m.header_watch_with() };

    const names = watching.map((friend) => toShortName(friend, watching));

    return {
      title: isEveryoneFound ? toHeaderName(names) : m.page_title_watch_with(),
      back: { href: pickerHref, label: m.button_label_watch_with_back() },
    };
  });

  const canPick = $derived(
    !isResults && $friendsState?.status === "ready" && $friends.length > 0,
  );

  const setType = (type?: MediaType) =>
    goto(UrlBuilder.watchWith({ with: params.watching, type }), {
      replaceState: true,
      noScroll: true,
      keepFocus: true,
    });

  const toggle = (friend: UserProfile) => {
    const slug = toUserSlug(friend);
    const slugs = picked.map(toUserSlug);

    goto(
      UrlBuilder.watchWith({
        picked: slugs.includes(slug)
          ? slugs.filter((other) => other !== slug)
          : [...slugs, slug],
        type: params.type,
      }),
      { replaceState: true, noScroll: true, keepFocus: true },
    );
  };
</script>

{#snippet dock()}
  <WatchWithDock
    count={picked.length}
    findHref={UrlBuilder.watchWith({
      with: picked.map(toUserSlug),
      type: params.type,
    })}
    onFind={() => trackFind({ friends: String(picked.length) })}
  />
{/snippet}

{#key canPick}
  <NavbarStateSetter
    {header}
    showFilters={false}
    contextualActions={canPick ? dock : undefined}
  />
{/key}

<div class="trakt-watch-with">
  {#if $friendsState?.status === "error"}
    <WatchWithMessage
      title={m.header_watch_with_friends_error()}
      description={m.text_watch_with_error()}
    >
      {#snippet action()}
        <Button
          style="outline"
          color="purple"
          size="small"
          label={m.button_label_retry()}
          onclick={() => $friendsState?.retry()}
        >
          {m.button_text_retry()}
        </Button>
      {/snippet}
    </WatchWithMessage>
  {:else if isResults}
    {#if $friendsState?.status !== "ready"}
      <div class="results-bar">
        <div class="avatars-skeleton" aria-hidden="true">
          {#each { length: params.watching.length + 1 }, index (index)}
            <Skeleton width="var(--ni-44)" height="var(--ni-44)" radius="50%" />
          {/each}
        </div>
        <WatchWithTypeToggle type={params.type} onChange={setType} />
      </div>
      <WatchWithResultsSkeleton />
    {:else if isEveryoneFound}
      <div class="results-bar">
        <WatchWithAvatars users={[$user, ...watching]} />
        <WatchWithTypeToggle type={params.type} onChange={setType} />
      </div>
      {#key [params.type, ...watching.map(({ id }) => id)].join()}
        <WatchWithResults friends={watching} type={params.type} {pickerHref} />
      {/key}
    {:else}
      <WatchWithMessage
        title={m.header_watch_with_not_friends()}
        description={m.text_watch_with_not_friends()}
      >
        {#snippet action()}
          <Button
            href={pickerHref}
            style="outline"
            color="purple"
            size="small"
            label={m.button_text_watch_with_pick_friends()}
          >
            {m.button_text_watch_with_pick_friends()}
          </Button>
        {/snippet}
      </WatchWithMessage>
    {/if}
  {:else if $friendsState?.status === "ready" && $friends.length === 0}
    <WatchWithMessage
      title={m.header_watch_with_no_friends()}
      description={m.text_watch_with_no_friends()}
    >
      {#snippet action()}
        <Button
          href={`${UrlBuilder.about()}#meet-the-team`}
          style="outline"
          color="purple"
          size="small"
          label={m.link_text_watch_with_find_people()}
        >
          {m.link_text_watch_with_find_people()}
        </Button>
      {/snippet}
    </WatchWithMessage>
  {:else}
    <WatchWithPicker
      friends={$friends}
      selectedIds={picked.map(({ id }) => id)}
      isLoading={$friendsState?.status !== "ready"}
      onToggle={toggle}
    />
  {/if}
</div>

<style>
  .trakt-watch-with {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);

    margin-inline: var(--layout-distance-side);
  }

  .results-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--gap-s);
  }

  .avatars-skeleton {
    display: flex;

    :global(.trakt-skeleton + .trakt-skeleton) {
      margin-inline-start: calc(-1 * var(--ni-12));
    }
  }
</style>
