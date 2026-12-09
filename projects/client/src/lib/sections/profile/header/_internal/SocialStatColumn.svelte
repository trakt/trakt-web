<script lang="ts">
  import { languageTag } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages.ts";
  import { toGroupedNumber } from "$lib/utils/formatting/number/toGroupedNumber.ts";
  import type { UserProfile } from "$lib/requests/models/UserProfile.ts";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import { onMount } from "svelte";
  import { profileDrawerNavigation } from "../../_internal/profileDrawerNavigation.ts";
  import { useFollowing } from "../../stores/useFollowing.ts";
  import { pickRandom } from "./pickRandom.ts";
  import type { ProfileStatAvatar } from "./ProfileStatAvatar.ts";
  import ProfileStatColumn from "./ProfileStatColumn.svelte";
  import type { ProfileStatRow } from "./ProfileStatRow.ts";
  import ProfileStatRows from "./ProfileStatRows.svelte";
  import { useProfileStats } from "./useProfileStats.ts";

  const { slug }: { slug: string } = $props();

  const FACES_PER_ROW = 3;


  const { stats, isLoading } = useProfileStats(fromRune(() => slug));
  const { profiles: following } = $derived(useFollowing(slug, "following"));
  const { profiles: followers } = $derived(useFollowing(slug, "followers"));

  // A fresh draw of faces per visit; seeded after mount so the server and
  // the first client render agree.
  let seed = $state(0);
  onMount(() => {
    seed = Math.floor(Math.random() * 2 ** 31);
  });

  // Each row draws with its own salt; following and followers often overlap,
  // and one shared seed would pick the same faces for both.
  const toFaces = (
    people: ReadonlyArray<UserProfile>,
    salt: number,
  ): ReadonlyArray<ProfileStatAvatar> =>
    seed === 0 ? [] : pickRandom(people, FACES_PER_ROW, seed + salt).map((
      person,
    ) => ({
      key: person.key,
      name: toDisplayableName(person),
      src: person.avatar.url,
      member: { ...person, veteran: person.isVip ? person.veteran : null },
    }));

  const { buildSocialDrawerLink } = profileDrawerNavigation();
  const link = $derived(buildSocialDrawerLink());

  const rows = $derived.by((): ProfileStatRow[] => {
    if (!$stats) return [];

    const locale = languageTag();
    const { movies, shows, seasons, episodes, network } = $stats;
    const commentCount = movies.comments + shows.comments + seasons.comments +
      episodes.comments;

    return [
      {
        key: "following",
        value: toGroupedNumber(network.following, locale),
        label: m.stat_label_following(),
        avatars: toFaces($following, 0),
      },
      {
        key: "followers",
        value: toGroupedNumber(network.followers, locale),
        label: m.stat_label_followers(),
        avatars: toFaces($followers, 1),
      },
      {
        key: "comments",
        value: toGroupedNumber(commentCount, locale),
        label: m.stat_label_comments(),
      },
    ];
  });
</script>

{#if $isLoading || rows.length > 0}
  <ProfileStatColumn
    title={m.list_title_social()}
    href={link.href}
   
  >
    <ProfileStatRows {rows} isLoading={$isLoading} />
  </ProfileStatColumn>
{/if}
