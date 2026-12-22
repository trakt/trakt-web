<script lang="ts">
  import { useIsMe } from "$lib/features/auth/stores/useIsMe";
  import { useUser } from "$lib/features/auth/stores/useUser";
  import SeasonalPause from "$lib/features/theme/components/SeasonalPause.svelte";
  import { resolveSlurm } from "$lib/features/webview/resolveSlurm.ts";
  import type { YirYear } from "$lib/requests/models/YirYear";
  import { useQuery } from "$lib/features/query/useQuery";
  import { userProfileQuery } from "$lib/requests/queries/users/userProfileQuery";
  import ReviewPreparing from "$lib/sections/review/ReviewPreparing.svelte";
  import { toLoadingState } from "$lib/utils/requests/toLoadingState";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import { map, of } from "rxjs";
  import ReviewPageShell from "./_internal/ReviewPageShell.svelte";
  import YirTitleSection from "./_internal/YirTitleSection.svelte";
  import YirHeader from "./_internal/YirHeader.svelte";
  import YirOwnSlugAddressBar from "./_internal/YirOwnSlugAddressBar.svelte";
  import { useYirDetail } from "./_internal/useYirDetail";
  import Yir2026 from "./2026/Yir2026.svelte";
  import YirAllTime from "./all-time/YirAllTime.svelte";
  import { getYirTemplate } from "./getYirTemplate";

  const { slug, year }: { slug: string; year: YirYear } = $props();

  const { user } = useUser();
  const { isMe } = $derived(useIsMe(slug));
  const slurm = resolveSlurm();
  const tokenOwnerQuery = useQuery(
    userProfileQuery({ slug: "me", slurm, enabled: Boolean(slurm) }),
  );
  const tokenOwner = tokenOwnerQuery.pipe(map(($query) => $query.data));
  const isTokenOwnerLoading = tokenOwnerQuery.pipe(map(toLoadingState));
  const isTokenOwner = $derived(
    Boolean(slurm) &&
      (slug === "me" ||
        slug.toLowerCase() === $tokenOwner?.slug?.toLowerCase()),
  );
  const isResolvingToken = $derived(
    Boolean(slurm) && slug !== "me" && $isTokenOwnerLoading,
  );
  const ownerSlurm = $derived(isTokenOwner ? slurm : undefined);

  const profileQuery = useQuery(
    fromRune(() => ({ slug, slurm: ownerSlurm })).pipe(
      map((params) => userProfileQuery(params)),
    ),
  );
  const profile = profileQuery.pipe(map(($query) => $query.data));
  const isProfileLoading = profileQuery.pipe(map(toLoadingState));

  const isOwner = $derived($isMe || isTokenOwner);
  const isSessionOwner = $derived($isMe && !isTokenOwner);
  const isTierKnown = $derived(
    !isResolvingToken &&
      (isSessionOwner
        ? Boolean($user)
        : Boolean($profile) || !$isProfileLoading),
  );
  const canBeVip = $derived(
    isOwner
      ? Boolean(isSessionOwner ? $user?.isVip : $profile?.isVip)
      : Boolean($profile?.isVip || $profile?.isDirector),
  );
  const canLoadDetail = $derived(
    !isResolvingToken &&
      (year === 2026 || isTokenOwner
        ? canBeVip
        : !$isMe || Boolean($user?.isVip)),
  );
  const { detail, isLoading, preparing } = $derived(
    canLoadDetail
      ? useYirDetail({ slug, year })
      : { detail: of(null), isLoading: of(false), preparing: of(null) },
  );
</script>

{#snippet review()}
  <!-- The 2024 template's hero is theme-aware (not a dark poster), so its header
       text tracks the theme; every other year uses the white-on-poster default. -->
  <ReviewPageShell
    id="year-in-review"
    headerForeground={year === 2024 && !$preparing ? "theme" : "poster"}
  >
    <YirHeader {slug} {year} isShareable={!$preparing} />
    <!-- Always mount the template so its scaffold (header text, hero shell)
         paints immediately; detail-dependent sections inside the template
         gate on `detail` and fill in once the query lands. -->
    {#if $preparing}
      <YirTitleSection {slug} {year} />
      <ReviewPreparing state={$preparing} />
    {:else if year === "all"}
      <YirAllTime detail={$detail ?? null} isLoading={$isLoading} {slug} />
    {:else}
      {@const Template = getYirTemplate(year)}
      <Template detail={$detail ?? null} isLoading={$isLoading} {slug} {year} />
    {/if}
  </ReviewPageShell>
{/snippet}

<SeasonalPause />

{#if slug === "me" && !slurm}
  <YirOwnSlugAddressBar />
{/if}

{#if year === 2026}
  <Yir2026
    detail={$detail ?? null}
    isLoading={$isLoading || Boolean($preparing)}
    reviewPreparing={$preparing ?? null}
    {slug}
    year={2026}
    fallback={review}
    profile={$profile ?? null}
    {isTierKnown}
    {canBeVip}
    {isOwner}
    slurm={ownerSlurm}
  />
{:else}
  {@render review()}
{/if}
