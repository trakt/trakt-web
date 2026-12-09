<script lang="ts">
  import ClampedText from "$lib/components/text/ClampedText.svelte";
  import { useIsMe } from "$lib/features/auth/stores/useIsMe";
  import { useUser } from "$lib/features/auth/stores/useUser";
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import AchievementsAnchorHost from "$lib/features/vip-achievements/AchievementsAnchorHost.svelte";
  import { useVipVeteran } from "$lib/features/vip-veteran/stores/useVipVeteran.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import RenderForFeature from "$lib/guards/RenderForFeature.svelte";
  import { useNavbarState } from "$lib/sections/navbar/useNavbarState.ts";
  import BlockedUserTag from "$lib/sections/profile-banner/BlockedUserTag.svelte";
  import PendingFollowTag from "$lib/sections/profile-banner/PendingFollowTag.svelte";
  import { useFollowUserRequest } from "$lib/sections/profile-banner/useFollowUserRequest.ts";
  import WatchingNowProfileStatus from "$lib/sections/watching-now/WatchingNowProfileStatus.svelte";
  import { useProfileWatchStatus } from "$lib/sections/watching-now/useProfileWatchStatus.ts";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import type { DisplayableProfileProps } from "../DisplayableProfileProps.ts";
  import DockFold from "./_internal/DockFold.svelte";
  import ProfileHeaderDock from "./_internal/ProfileHeaderDock.svelte";
  import ProfileHeaderActions from "./_internal/ProfileHeaderActions.svelte";
  import ProfileHeaderBackdrop from "./_internal/ProfileHeaderBackdrop.svelte";
  import ProfileStatPager from "./_internal/ProfileStatPager.svelte";
  import ProfileStatStrip from "./_internal/ProfileStatStrip.svelte";
  import ProfileTierAvatar from "./_internal/ProfileTierAvatar.svelte";
  import ProfileTierTag from "./_internal/ProfileTierTag.svelte";
  import TasteMatch from "./_internal/TasteMatch.svelte";
  import { toProfileTier } from "./_internal/toProfileTier.ts";
  import { useVipVeteranEnabled } from "$lib/features/vip-veteran/stores/useVipVeteranEnabled.ts";
  import { toProfileTierStyle } from "./_internal/toProfileTierStyle.ts";

  const { profile, slug }: DisplayableProfileProps = $props();

  const { blocked } = useUser();
  const { isMe } = $derived(useIsMe(slug));
  const { followStatus } = $derived(useFollowUserRequest(slug));
  const { veteran } = useVipVeteran(fromRune(() => slug));

  const tier = $derived(
    toProfileTier({
      isVip: profile.isVip,
      isDirector: profile.isDirector,
      veteran: profile.isVip ? $veteran : null,
    }),
  );
  const tierStyle = $derived(toProfileTierStyle(tier));
  const isRingShown = useVipVeteranEnabled();
  const ringMember = $derived(
    $isRingShown
      ? { ...profile, veteran: profile.isVip ? $veteran : null }
      : null,
  );

  const name = $derived(toDisplayableName(profile));

  // What they are watching right now, or for an hour after, what they last
  // watched: the Watching now panel's own poll, so both agree.
  const { status: watchStatus } = useProfileWatchStatus(fromRune(() => slug));
  const liveTone = $derived(
    $watchStatus.kind === "live"
      ? $watchStatus.nowPlaying.action === "checkin"
        ? "purple"
        : "green"
      : null,
  );
  const hasStats = $derived(profile.isVip || $isMe === true);
  const isBlocked = $derived($blocked.has(slug));
  const isPending = $derived($followStatus === "pending");
  const hasKicker = $derived(tier != null || !!profile.location);

  // Desktop folds the header into the navbar once the name row slides under
  // it. One observer, rooted on the viewport minus the navbar's height.
  let isDocked = $state(false);

  function trackDock(node: HTMLElement) {
    const navbar = document.querySelector(".trakt-navbar");
    const navbarHeight = Math.round(navbar?.getBoundingClientRect().height ?? 0);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;

        const rootTop = entry.rootBounds?.top ?? 0;
        isDocked = !entry.isIntersecting &&
          entry.boundingClientRect.top < rootTop;
      },
      { rootMargin: `-${navbarHeight}px 0px 0px 0px`, threshold: 0 },
    );

    observer.observe(node);
    return { destroy: () => observer.disconnect() };
  }

  const { set: setNavbar } = useNavbarState();

  $effect(() => {
    setNavbar({ dock: { leading: dockLeading, trailing: dockTrailing } });
    return () => setNavbar({ dock: null });
  });
</script>

{#snippet dockLeading()}
  <RenderFor audience="all" device={["desktop"]}>
    <DockFold isVisible={isDocked} {tierStyle}>
      <ProfileHeaderDock {name} avatar={profile.avatar} {tier} />
    </DockFold>
  </RenderFor>
{/snippet}

{#snippet dockTrailing()}
  <RenderFor audience="all" device={["desktop"]}>
    <DockFold isVisible={isDocked} {tierStyle}>
      <ProfileHeaderActions {profile} {slug} />
    </DockFold>
  </RenderFor>
{/snippet}

{#snippet statusTag()}
  <RenderFor audience="authenticated">
    {#if !$isMe && isBlocked}
      <BlockedUserTag />
    {:else if !$isMe && isPending}
      <PendingFollowTag />
    {/if}
  </RenderFor>
{/snippet}

{#snippet watchStatusLine()}
  {#if $watchStatus.kind !== "none"}
    <WatchingNowProfileStatus status={$watchStatus} {name} />
  {/if}
{/snippet}

{#snippet tasteMatch(size: "ring" | "capsule")}
  {#if $isMe === false && !isBlocked}
    <RenderFor audience="authenticated">
      <div class="profile-header-match reveal" style:--reveal-index={5}>
        <TasteMatch {slug} {size} />
      </div>
    </RenderFor>
  {/if}
{/snippet}

<section
  class="trakt-profile-header"
  style={tierStyle}
  aria-label={name}
  data-hj-suppress
  data-sentry-mask
>
  <ProfileHeaderBackdrop
    coverUrl={profile.cover?.url}
    hasBloom={tier != null}
  />

  <div class="profile-header-identity">
    <div class="profile-header-avatar reveal" style:--reveal-index={0}>
      <ProfileTierAvatar
        name={profile.name.first}
        avatar={profile.avatar}
        isEditable={$isMe === true}
        isFaceted={tier?.tone === "director"}
        member={ringMember}
        {liveTone}
        badge={statusTag}
      />
    </div>

    <div class="profile-header-details">
      <div
        class="profile-header-name-row reveal"
        style:--reveal-index={1}
        use:trackDock
      >
        <h1 class="profile-header-name">{name}</h1>
        <RenderFor audience="all" device={["tablet-lg", "desktop"]}>
          <ProfileHeaderActions {profile} {slug} />
        </RenderFor>
      </div>

      {#if hasKicker}
        <div class="profile-header-kicker reveal" style:--reveal-index={2}>
          {#if tier}
            <span class="kicker-tag">
              <ProfileTierTag label={tier.label} />
            </span>
            {#if tier.sinceYear}
              <span class="kicker-since">
                {m.text_profile_vip_since({ year: tier.sinceYear })}
              </span>
            {/if}
          {/if}
          {#if profile.location}
            {#if tier}
              <span class="kicker-dot" aria-hidden="true"></span>
            {/if}
            <span class="kicker-location">{profile.location}</span>
          {/if}
          {#if $watchStatus.kind !== "none"}
            <RenderFor audience="all" device={["tablet-lg", "desktop"]}>
              <span class="kicker-status">{@render watchStatusLine()}</span>
            </RenderFor>
          {/if}
          {#if $isMe === true}
            <RenderForFeature
              flag={FeatureFlag.VipAchievements}
              audience="director"
            >
              {#snippet enabled()}
                <span class="kicker-dot" aria-hidden="true"></span>
                <AchievementsAnchorHost />
              {/snippet}
            </RenderForFeature>
          {/if}
        </div>
      {/if}

      {#if !hasKicker && $watchStatus.kind !== "none"}
        <RenderFor audience="all" device={["tablet-lg", "desktop"]}>
          <div class="profile-header-kicker reveal" style:--reveal-index={2}>
            <span class="kicker-status">{@render watchStatusLine()}</span>
          </div>
        </RenderFor>
      {/if}

      <!-- Phones give the status its own row, so only the title shortens. -->
      {#if $watchStatus.kind !== "none"}
        <RenderFor audience="all" device={["mobile", "tablet-sm"]}>
          <div class="profile-header-status reveal" style:--reveal-index={2}>
            {@render watchStatusLine()}
          </div>
        </RenderFor>
      {/if}

      {#if profile.about}
        <div class="profile-header-bio reveal" style:--reveal-index={3}>
          <ClampedText label={m.button_label_read_more()} lineCount={2}>
            {profile.about}
          </ClampedText>
        </div>
      {/if}
    </div>

    <RenderFor audience="all" device={["tablet-lg", "desktop"]}>
      {@render tasteMatch("ring")}
    </RenderFor>

    <RenderFor audience="all" device={["mobile", "tablet-sm"]}>
      <div class="profile-header-action-row reveal" style:--reveal-index={4}>
        {@render tasteMatch("capsule")}
        <div class="profile-header-action-pill">
          <ProfileHeaderActions {profile} {slug} />
        </div>
      </div>
    </RenderFor>
  </div>

  <!-- Five columns need desktop width; tablets page through them instead. -->
  <div class="profile-header-stats reveal" style:--reveal-index={4}>
    <RenderFor audience="all" device={["desktop"]}>
      <ProfileStatStrip {slug} {hasStats} />
    </RenderFor>
    <RenderFor audience="all" device={["mobile", "tablet-sm", "tablet-lg"]}>
      <ProfileStatPager {slug} {hasStats} />
    </RenderFor>
  </div>
</section>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-profile-header {
    --header-inset-inline: clamp(var(--ni-32), 8.4%, var(--ni-120));
    --font-size-profile-name: var(--ni-44);
    --font-size-profile-bio: calc(var(--ni-14) + var(--ni-1));

    position: relative;
    z-index: 0;

    align-self: flex-start;
    box-sizing: border-box;

    // As wide as the Favorites row below it.
    inline-size: calc(100% - 2 * var(--layout-distance-side));
    margin-inline: var(--layout-distance-side);

    // On desktop, as wide as a full row of list cards, which stops one list
    // gap short of the content edge. Never narrower than the rows under it:
    // card widths jump whenever another card fits, so nothing sized from a
    // card count may set the header's width.
    @include for-desktop {
      inline-size: calc(
        100% - 2 * var(--layout-distance-side) - var(--list-gap)
      );
    }

    padding-block: var(--ni-40) var(--ni-36);
    padding-inline: var(--header-inset-inline);

    display: flex;
    flex-direction: column;
    gap: var(--ni-32);

    @include for-tablet-sm-and-below {
      --header-inset-inline: var(--ni-12);
      --font-size-profile-name: var(--ni-30);
      --font-size-profile-bio: calc(var(--ni-12) + var(--ni-1));

      padding-block: var(--ni-28) var(--ni-8);
      gap: var(--ni-22);

      text-align: center;
    }
  }

  // The summary header's rule over its columns: a hairline across the strip,
  // the column titles 20px under it.
  .profile-header-stats {
    padding-block-start: var(--ni-20);
    border-block-start: var(--ni-1) solid
      var(
        --color-hairline,
        color-mix(in srgb, var(--color-foreground) 7%, transparent)
      );
  }

  .profile-header-identity {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    column-gap: var(--ni-28);

    @include for-tablet-sm-and-below {
      display: flex;
      flex-direction: column;
      align-items: center;
    }
  }

  // On tablets the ring drops under the name so the name keeps its room.
  .profile-header-match {
    @include for-tablet-lg {
      grid-column: 2;
      grid-row: 2;
      margin-block-start: var(--ni-16);
    }
  }

  .profile-header-avatar {
    :global(.trakt-profile-image) {
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    :global(.trakt-blocked-user-tag),
    :global(.trakt-pending-follow-tag) {
      position: absolute;
      inset-block-end: calc(-1 * var(--ni-8));
      z-index: var(--layer-raised);
    }
  }

  .profile-header-details {
    min-inline-size: 0;

    display: flex;
    flex-direction: column;
    align-items: flex-start;

    @include for-tablet-sm-and-below {
      align-items: center;
      inline-size: 100%;
      margin-block-start: var(--ni-14);
    }
  }

  .profile-header-name-row {
    max-inline-size: 100%;

    display: flex;
    align-items: center;
    gap: var(--ni-16);
  }

  .profile-header-name {
    min-inline-size: 0;
    margin: 0;

    font-size: var(--font-size-profile-name);
    font-weight: 800;
    letter-spacing: -0.03em;
    line-height: 1.1;

    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;

    @include for-tablet-sm-and-below {
      max-inline-size: var(--ni-340);

      letter-spacing: -0.025em;
      line-height: 1.15;
    }
  }

  .profile-header-kicker {
    max-inline-size: 100%;
    margin-block-start: var(--ni-10);

    display: flex;
    align-items: center;
    gap: var(--ni-12);

    @include for-tablet-sm-and-below {
      inline-size: 100%;
      padding-inline: var(--ni-20);
      box-sizing: border-box;

      display: grid;
      grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);

      .kicker-since {
        grid-column: 1;
        justify-self: end;
      }

      .kicker-tag {
        grid-column: 2;
      }

      .kicker-location {
        grid-column: 3;
        justify-self: start;
        max-inline-size: 100%;

        // Free members have no tier, so the location is the whole line.
        &:only-child {
          grid-column: 1 / -1;
          justify-self: center;
        }
      }

      .kicker-dot {
        display: none;
      }

      // The achievements link needs the whole line, so the kicker becomes
      // one centred row that wraps instead of the tag-centred grid.
      &:has(:global(.trakt-achievements-anchor)) {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        row-gap: var(--ni-6);
      }
    }
  }

  .kicker-tag {
    display: flex;

    @include for-tablet-sm-and-below {
      :global(.trakt-profile-tier-tag) {
        --tag-width: var(--ni-96);
        --tag-height: var(--ni-24);
        --tag-font-size: var(--font-size-tag);
      }
    }
  }

  .kicker-since,
  .kicker-location {
    @include label;
    white-space: nowrap;

    @include for-tablet-sm-and-below {
      @include caption;
    }
  }

  .kicker-since {
    color: var(--tier-kicker);
  }

  .kicker-location {
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    color: var(--color-text-secondary);
  }

  .kicker-dot {
    flex: none;

    inline-size: var(--ni-3);
    block-size: var(--ni-3);
    border-radius: 50%;
    background: var(--color-text-secondary);
  }

  // The status gives way before the role and location do: on desktop its
  // title shortens in the row, on tablets it wraps under them.
  .kicker-status {
    display: flex;
    flex: 0 1000 auto;
    min-inline-size: 0;
  }

  .profile-header-kicker {
    @include for-tablet-lg {
      flex-wrap: wrap;
      row-gap: calc(var(--ni-4) * 2);
    }
  }

  .profile-header-status {
    display: flex;
    justify-content: center;

    inline-size: 100%;
    box-sizing: border-box;
    margin-block-start: var(--ni-14);
    padding-inline: var(--ni-20);
  }

  .profile-header-bio {
    max-inline-size: var(--ni-640);
    margin-block-start: var(--ni-12);

    :global(.line-clamp-content) {
      font-size: var(--font-size-profile-bio);
      line-height: 1.5;
      color: color-mix(in srgb, var(--color-text-primary) 78%, transparent);
      text-wrap: pretty;
    }

    @include for-tablet-sm-and-below {
      max-inline-size: 100%;
      padding-inline: var(--ni-32);

      :global(.line-clamp-content) {
        line-height: calc(var(--ni-18) + var(--ni-1));
      }

      :global(.trakt-clamped-text) {
        align-items: center;
      }
    }
  }

  .profile-header-action-row {
    margin-block-start: var(--ni-16);

    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: var(--ni-8);
  }

  .profile-header-action-pill {
    padding: var(--ni-4);
    border-radius: var(--border-radius-xl);
    background: color-mix(in srgb, var(--color-foreground) 5%, transparent);
  }

  // Entrance: each block fades and rises a little, staggered in reading
  // order. Plays once per profile, never loops.
  @media (prefers-reduced-motion: no-preference) {
    .reveal {
      animation: profile-header-rise 420ms cubic-bezier(0.22, 1, 0.36, 1)
        both;
      animation-delay: calc(var(--reveal-index, 0) * 60ms);
    }
  }

  @keyframes profile-header-rise {
    from {
      opacity: 0;
      transform: translateY(var(--ni-8));
    }
  }
</style>
