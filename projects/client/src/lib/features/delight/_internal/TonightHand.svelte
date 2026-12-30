<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import { useUser } from "$lib/features/auth/stores/useUser.ts";
  import type { DiscoverMode } from "$lib/features/filters/models/DiscoverMode.ts";
  import { languageTag } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { useWatchList } from "$lib/sections/lists/watchlist/useWatchList.ts";
  import { DEFAULT_PAGE_SIZE } from "$lib/utils/constants.ts";
  import { prefersReducedMotion } from "$lib/utils/devices/prefersReducedMotion.ts";
  import { toHumanDuration } from "$lib/utils/formatting/date/toHumanDuration.ts";
  import { safeLocalStorage } from "$lib/utils/storage/safeStorage.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import { combineLatest, filter, firstValueFrom, map } from "rxjs";
  import { onMount, untrack } from "svelte";
  import { delightAnnouncements } from "../delightAnnouncements.ts";
  import { findListsAnchor } from "../findListsAnchor.ts";
  import { MotionCurve } from "../MotionCurve.ts";
  import { MotionDuration } from "../MotionDuration.ts";
  import { MotionSpring } from "../MotionSpring.ts";
  import { playMotion } from "../playMotion.ts";
  import { createDelightLimits } from "./createDelightLimits.ts";
  import { pickTonight } from "./pickTonight.ts";
  import { toLimitKey } from "./toLimitKey.ts";

  const DEAL_GAP = 90;
  const TURN_DEGREES = 5;
  const TEXT_DELAY = 300;

  const { type, onempty }: { type: DiscoverMode; onempty: () => void } =
    $props();

  const { user } = useUser();
  const { track } = useTrack(AnalyticsEvent.DelightFollowUp);
  const { track: trackPlay } = useTrack(AnalyticsEvent.DelightPlay);
  const startWatching = useWatchList({
    type: untrack(() => type),
    intent: "start",
    limit: DEFAULT_PAGE_SIZE,
  });
  const longestWaiting = useWatchList({
    type: untrack(() => type),
    intent: "start",
    limit: DEFAULT_PAGE_SIZE,
    sortBy: "added",
    sortHow: "asc",
  });

  let picks = $state<ReturnType<typeof pickTonight>>([]);

  const isAlive = { current: true };

  onMount(() => {
    firstValueFrom(
      combineLatest([
        longestWaiting.list,
        startWatching.list,
        longestWaiting.isLoading,
        startWatching.isLoading,
      ]).pipe(
        filter(
          ([, , isWaitingLoading, isShownLoading]) =>
            !isWaitingLoading && !isShownLoading,
        ),
        map(([$waiting, $shown]) =>
          pickTonight({
            waiting: $waiting.map(({ entry }) => entry),
            shown: $shown.map(({ entry }) => entry),
          }),
        ),
      ),
      { defaultValue: [] },
    ).then((titles) => {
      if (!isAlive.current) return;

      const { claim } = createDelightLimits({ storage: safeLocalStorage });
      const key = toLimitKey.tonight(new Date().toDateString());

      if (titles.length === 0 || !claim({ userId: $user.id, key })) {
        onempty();
        return;
      }

      picks = titles;
      trackPlay({ moment: "tonight" });
      delightAnnouncements.next(m.text_delight_announce_caught_up());
    });

    return () => (isAlive.current = false);
  });

  const toTurn = (index: number) =>
    (index - (picks.length - 1) / 2) * TURN_DEGREES;

  const deal = (index: number) => (element: HTMLElement) => {
    const lists = findListsAnchor();
    if (!lists || prefersReducedMotion()) return;

    const spot = element.getBoundingClientRect();
    const x = lists.left + lists.width / 2 - (spot.left + spot.width / 2);
    const y = lists.top + lists.height / 2 - (spot.top + spot.height / 2);

    playMotion({
      element,
      keyframes: [
        {
          transform: `translate(${x}px, ${y}px) scale(0.3) rotate(${30 - index * 20}deg)`,
          opacity: 0,
        },
        { opacity: 1, offset: 0.25 },
        { transform: "none", opacity: 1 },
      ],
      options: {
        ...MotionSpring.snappy,
        delay: index * DEAL_GAP,
        fill: "backwards",
      },
    });
  };

  const enterText = (element: HTMLElement) => {
    if (prefersReducedMotion()) return;

    playMotion({
      element,
      keyframes: [
        { transform: "translateY(var(--ni-8))", opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      options: {
        delay: TEXT_DELAY,
        duration: MotionDuration.medium,
        easing: MotionCurve.out,
        fill: "backwards",
      },
    });
  };
</script>

{#if picks.length > 0}
  <div class="trakt-tonight-hand">
    <div class="tonight-posters">
      {#each picks as pick, index (pick.key)}
        <div class="tonight-pick" style:--pick-turn="{toTurn(index)}deg">
          <div {@attach deal(index)}>
            <Link
              href={UrlBuilder.media(pick.type, pick.slug)}
              label={pick.title}
              onclick={() => track({ moment: "tonight", action: "open-title" })}
            >
              <div class="tonight-poster">
                <CrossOriginImage
                  src={pick.poster.url.thumb}
                  alt=""
                  animate={false}
                  loading="eager"
                />
              </div>
            </Link>
            <p class="secondary small no-wrap">
              {"episode" in pick
                ? m.tag_text_number_of_episodes({ count: pick.episode.count })
                : toHumanDuration({ minutes: pick.runtime }, languageTag())}
            </p>
          </div>
        </div>
      {/each}
    </div>
    <div class="tonight-text" {@attach enterText}>
      <p class="bold large">{m.text_delight_caught_up()}</p>
      <p class="secondary">{m.text_delight_tonight_picks()}</p>
    </div>
  </div>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-tonight-hand {
    display: flex;
    align-items: center;
    gap: var(--ni-40);

    height: 100%;
    padding-inline: var(--ni-16);

    @include for-mobile {
      justify-content: center;
      gap: var(--gap-m);
      padding-inline: 0;
    }
  }

  .tonight-posters {
    display: flex;
    gap: var(--gap-xs);
    flex-shrink: 0;
  }

  .tonight-pick {
    rotate: calc(var(--rtl-sign) * var(--pick-turn));
    text-align: center;
  }

  .tonight-poster {
    width: var(--ni-80);
    aspect-ratio: 2 / 3;
    margin-bottom: var(--ni-4);
    overflow: hidden;
    border-radius: var(--border-radius-m);
    box-shadow: var(--shadow-raised);

    @include for-mobile {
      width: var(--ni-64);
    }

    :global(img) {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .tonight-text {
    min-width: 0;
  }
</style>
