<script lang="ts">
  import Drawer from "$lib/components/drawer/Drawer.svelte";
  import TabView from "$lib/components/tabs/TabView.svelte";
  import { useAuth } from "$lib/features/auth/stores/useAuth";
  import { useIsMe } from "$lib/features/auth/stores/useIsMe";
  import * as m from "$lib/features/i18n/messages.ts";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName";
  import { quintOut } from "svelte/easing";
  import type { TransitionConfig } from "svelte/transition";
  import {
    ProfileDrawers,
    profileDrawerNavigation,
  } from "../../../_internal/profileDrawerNavigation.ts";
  import type { ProfileSection } from "../../../_internal/ProfileSection.ts";
  import { toProfileSectionGroup } from "../../../_internal/toProfileSectionGroup.ts";
  import { toProfileSections } from "../../../_internal/toProfileSections.ts";
  import type { DisplayableProfileProps } from "../../../DisplayableProfileProps.ts";
  import NewFavesList from "../../../header/NewFavesList.svelte";
  import SocialList from "../../../header/SocialList.svelte";
  import LeaderboardList from "../../../leaderboard/LeaderboardList.svelte";
  import AllTimeStatsContent from "./AllTimeStatsContent.svelte";
  import MonthStatsContent from "./MonthStatsContent.svelte";

  const PANEL_IN_MS = 280;
  const PANEL_OUT_MS = 160;
  const PANEL_SHIFT_PX = 24;

  type ProfileSectionsDrawerProps = DisplayableProfileProps & {
    section: ProfileSection;
    highlightedFave?: string;
    onClose: () => void;
  };

  const {
    profile,
    slug,
    section,
    highlightedFave,
    onClose,
  }: ProfileSectionsDrawerProps = $props();

  const SECTION_LABELS: Record<ProfileSection, () => string> = {
    [ProfileDrawers.MonthStats]: m.text_this_month,
    [ProfileDrawers.AllTimeStats]: m.text_lifetime,
    [ProfileDrawers.NewFaves]: m.text_new_faves,
    [ProfileDrawers.Leaderboard]: m.text_leaderboard,
    [ProfileDrawers.Social]: m.list_title_social,
  };

  const { isAuthorized } = useAuth();
  const { isMe } = $derived(useIsMe(slug));
  const isReducedMotion = useMedia(WellKnownMediaQuery.reducedMotion);
  const { openSection } = profileDrawerNavigation();

  const sections = $derived(
    toProfileSections({
      hasStats: profile.isVip || $isMe === true,
      hasLeaderboard: $isAuthorized,
    }),
  );
  // Tabs only switch within a pair (this month and lifetime, leaderboard and
  // social); a section on its own gets a plain titled drawer.
  const group = $derived(toProfileSectionGroup({ section, sections }));
  const tabs = $derived(
    group.length > 1
      ? group.map((value) => ({ value, label: SECTION_LABELS[value]() }))
      : null,
  );
  const name = $derived(toDisplayableName(profile));

  // The leaderboard list waits for the drawer to finish opening, as it did
  // in its own drawer; once open, switching to it mounts it straight away.
  let isOpened = $state(false);
  let direction = $state<1 | -1>(1);
  let stage = $state<HTMLElement>();

  function select(value: string) {
    const target = group.find((candidate) => candidate === value);
    if (!target || target === section) return;

    direction = group.indexOf(target) > group.indexOf(section) ? 1 : -1;
    openSection(target);
  }

  // Each section starts at the top, not at the last one's scroll offset.
  $effect(() => {
    void section;
    stage?.closest(".trakt-drawer-content")?.scrollTo({ top: 0 });
  });

  function panel(
    _: Element,
    { isLeaving }: { isLeaving: boolean },
  ): TransitionConfig {
    const shift = (isLeaving ? -1 : 1) * direction * PANEL_SHIFT_PX;

    return {
      duration: isLeaving ? PANEL_OUT_MS : PANEL_IN_MS,
      easing: quintOut,
      css: (t) =>
        $isReducedMotion
          ? `opacity: ${t};`
          : `opacity: ${t}; transform: translateX(calc(var(--rtl-sign, 1) * ${
            (1 - t) * shift
          }px));`,
    };
  }
</script>

{#snippet sectionPanel()}
  <div class="profile-sections-stage" bind:this={stage}>
    {#key section}
      <div
        class="profile-sections-panel"
        in:panel={{ isLeaving: false }}
        out:panel={{ isLeaving: true }}
      >
        {#if section === ProfileDrawers.MonthStats}
          <MonthStatsContent {slug} />
        {:else if section === ProfileDrawers.AllTimeStats}
          <AllTimeStatsContent {slug} />
        {:else if section === ProfileDrawers.NewFaves}
          <NewFavesList {slug} highlighted={highlightedFave} />
        {:else if section === ProfileDrawers.Leaderboard}
          {#if isOpened}
            <LeaderboardList {slug} variant="plain" />
          {/if}
        {:else}
          <SocialList {slug} />
        {/if}
      </div>
    {/key}
  </div>
{/snippet}

<Drawer
  {onClose}
  title={tabs ? name : SECTION_LABELS[section]()}
  metaInfo={tabs ? undefined : name}
  size="tall"
  onOpened={() => (isOpened = true)}
>
  {#if tabs}
    <TabView
      value={section}
      {tabs}
      onChange={select}
      ariaLabel={m.text_profile_tabs_label()}
      panel={sectionPanel}
    />
  {:else}
    {@render sectionPanel()}
  {/if}
</Drawer>

<style lang="scss">
  // Outgoing and incoming sections share one cell while they cross.
  .profile-sections-stage {
    display: grid;
  }

  .profile-sections-panel {
    grid-area: 1 / 1;
    min-inline-size: 0;
  }
</style>
