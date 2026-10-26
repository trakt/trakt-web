<script lang="ts">
  import type { YirShareOwner } from "./_internal/share/YirShareOwner";
  import { page } from "$app/state";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import { useUser } from "$lib/features/auth/stores/useUser";
  import { useWebviewSession } from "$lib/features/webview/useWebviewSession";
  import type { UserProfile } from "$lib/requests/models/UserProfile";
  import type { YirDetail } from "$lib/requests/models/YirDetail";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import NavbarStateSetter from "$lib/sections/navbar/NavbarStateSetter.svelte";
  import { IS_DEV } from "$lib/utils/env";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import type { Snippet } from "svelte";
  import { useFreeYearReview } from "./_internal/free/useFreeYearReview";
  import YirFree from "./_internal/free/YirFree.svelte";
  import { isYirOpen } from "./_internal/isYirOpen";
  import { parsePersonaPreview } from "./_internal/parsePersonaPreview";
  import { parseTierPreview } from "./_internal/parseTierPreview";
  import Yir2026Vip from "./_internal/Yir2026Vip.svelte";
  import YirPersonaToggles from "./_internal/YirPersonaToggles.svelte";

  const {
    detail,
    slug,
    year,
    fallback,
    profile,
    isTierKnown,
    canBeVip,
    isOwner,
    slurm,
  }: {
    detail: YirDetail | null;
    isLoading: boolean;
    slug: string;
    year: number;
    fallback: Snippet;
    profile: UserProfile | null;
    isTierKnown: boolean;
    canBeVip: boolean;
    isOwner: boolean;
    slurm?: string;
  } = $props();

  const { user } = useUser();

  const name = $derived(profile?.name.first || profile?.username || slug);
  const privateName = $derived.by(() => {
    if (isOwner) return undefined;
    return profile ? toDisplayableName(profile) : slug;
  });

  const shareOwner = $derived.by((): YirShareOwner | undefined => {
    if (!isOwner || !profile?.slug) return undefined;
    return { slug: profile.slug, isPrivate: profile.private, slurm };
  });

  const canPreview = $derived(Boolean($user?.isDirector) || IS_DEV);
  const isOpen = $derived(canPreview || isYirOpen(new Date()));

  const isFreePreview = $derived(
    canPreview && parseTierPreview(page.url.searchParams),
  );
  const isFree = $derived(isFreePreview || (isTierKnown && !canBeVip));

  const { review: freeReview } = useFreeYearReview(
    fromRune(() => ({
      year,
      isEnabled: isOpen && isFree && isOwner,
      slurm,
    })),
  );

  const { track } = useTrack(AnalyticsEvent.YearReviewView);
  let lastTrackedView: string | undefined;

  const isPreview = $derived(
    canPreview &&
      (isFreePreview ||
        parsePersonaPreview(page.url.searchParams) !== undefined),
  );

  const trackView = (tier: "free" | "vip") => {
    if (isPreview) return;

    const view = `${slug}/${year}`;
    if (lastTrackedView === view) return;

    lastTrackedView = view;
    track({ tier, owner: isOwner ? "me" : "other" });
  };

  $effect(() => {
    if (isFree && $freeReview) trackView("free");
  });

  const webview = useWebviewSession();
</script>

{#if !isOpen}
  {@render fallback()}
{:else if !isFree && isTierKnown}
  <Yir2026Vip
    {detail}
    {slug}
    {year}
    {name}
    isMe={isOwner}
    {shareOwner}
    {fallback}
    {slurm}
    onview={() => trackView("vip")}
  />
{:else}
  <NavbarStateSetter mode={webview.isStandalone ? "hidden" : "minimal"} />
  {#if isFree}
    <YirFree
      {slug}
      {year}
      review={$freeReview}
      {privateName}
      {profile}
      {slurm}
    />
    <RenderFor audience="director">
      <YirPersonaToggles persona={null} runnerUp={null} />
    </RenderFor>
  {/if}
{/if}
