<script lang="ts">
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import NavbarStateSetter from "$lib/sections/navbar/NavbarStateSetter.svelte";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia.ts";
  import { toUserSlug } from "$lib/utils/profile/toUserSlug.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import { toHeaderName } from "./_internal/toHeaderName.ts";
  import { toShortName } from "$lib/utils/profile/toShortName.ts";
  import WatchWithDock from "./_internal/WatchWithDock.svelte";
  import { useWatchWithGroup } from "./useWatchWithGroup.ts";

  const { group } = useWatchWithGroup();
  const isSplit = useMedia(WellKnownMediaQuery.desktop);
  const { track: trackFind } = useTrack(AnalyticsEvent.WatchWithFind);

  const members = $derived($group?.members ?? []);
  const isResultsPage = $derived(!$isSplit && $group?.hasResults === true);

  const header = $derived.by(() => {
    if (!isResultsPage) return { title: m.page_title_social_hub() };

    const names = members.map((friend) => toShortName(friend, members));

    return {
      title: $group?.isEveryoneFound
        ? toHeaderName(names)
        : m.page_title_watch_with(),
      back: {
        href: UrlBuilder.social.watchWith({
          picked: $group?.slugs,
          type: $group?.type,
        }),
        label: m.button_label_watch_with_back(),
      },
    };
  });

  const canFind = $derived(!$isSplit && !isResultsPage && members.length > 0);
</script>

{#snippet dock()}
  <WatchWithDock
    href={UrlBuilder.social.watchWith({
      with: members.map(toUserSlug),
      type: $group?.type,
    })}
    onFind={() => trackFind({ friends: String(members.length) })}
  />
{/snippet}

{#key canFind}
  <NavbarStateSetter
    {header}
    showFilters={false}
    contextualActions={canFind ? dock : undefined}
  />
{/key}
