<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import SegmentedSelect from "$lib/components/select/SegmentedSelect.svelte";
  import { useIsMe } from "$lib/features/auth/stores/useIsMe";
  import { useUser } from "$lib/features/auth/stores/useUser";
  import * as m from "$lib/features/i18n/messages.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import PersonList from "$lib/sections/components/person-row/PersonList.svelte";
  import PersonRow from "$lib/sections/components/person-row/PersonRow.svelte";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import type { DisplayableProfileProps } from "../DisplayableProfileProps.ts";
  import { useFollowing } from "../stores/useFollowing.ts";
  import SocialFollowAction from "./_internal/SocialFollowAction.svelte";
  import { useProfileStats } from "./_internal/useProfileStats.ts";

  type SocialTab = "followers" | "following";

  const { slug }: Pick<DisplayableProfileProps, "slug"> = $props();

  let tab = $state<SocialTab>("followers");

  const { user } = useUser();
  const { isMe } = $derived(useIsMe(slug));
  const { stats } = useProfileStats(fromRune(() => slug));
  const { profiles, isLoading } = $derived(useFollowing(slug, tab));

  const options = $derived([
    {
      value: "followers" as const,
      text: m.button_text_followers(),
      label: m.button_label_followers(),
      count: $stats?.network.followers,
    },
    {
      value: "following" as const,
      text: m.button_text_following(),
      label: m.button_label_following(),
      count: $stats?.network.following,
    },
  ]);
</script>

<div class="trakt-social-list" aria-busy={$isLoading}>
  <SegmentedSelect
    {options}
    value={tab}
    variant="glass"
    ariaLabel={m.list_title_social()}
    fill
    onChange={(value) => (tab = value)}
  />

  <PersonList>
    {#each $profiles as person (person.key)}
      {@const personSlug = person.slug ?? person.username}
      {#snippet location()}{person.location}{/snippet}
      <PersonRow
        user={person}
        href={UrlBuilder.profile.user(personSlug)}
        meta={person.location ? location : undefined}
      >
        {#snippet trailing()}
          <RenderFor audience="authenticated">
            {#if personSlug !== $user?.slug}
              <span class="social-drawer-action">
                <SocialFollowAction
                  slug={personSlug}
                  name={toDisplayableName(person)}
                  isFollower={$isMe === true && tab === "followers"}
                />
              </span>
            {/if}
          </RenderFor>
        {/snippet}
      </PersonRow>
    {/each}
  </PersonList>

  <Link href={UrlBuilder.profile.social(slug)} color="inherit">
    <span class="social-drawer-all">{m.button_label_view_all_social()}</span>
  </Link>
</div>


<style lang="scss">
  .trakt-social-list {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);

    :global(.trakt-link) {
      text-decoration: none;
    }
  }

  // Never narrower than the design's pill, whichever labels are on screen.
  .social-drawer-action {
    display: grid;
    min-inline-size: calc(var(--ni-112) + var(--ni-4));

    :global(.trakt-button) {
      inline-size: 100%;
    }
  }

  .social-drawer-all {
    display: flex;
    justify-content: center;

    padding: var(--ni-12);
    border-radius: var(--border-radius-l);

    font-weight: 700;
    background: color-mix(in srgb, var(--color-foreground) 4%, transparent);
    transition: background-color var(--transition-increment) ease;

    &:hover {
      background: color-mix(in srgb, var(--color-foreground) 8%, transparent);
    }
  }
</style>
