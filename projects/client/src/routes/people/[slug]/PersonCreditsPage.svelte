<script lang="ts">
  import * as m from "$lib/features/i18n/messages";
  import type { MediaType } from "$lib/requests/models/MediaType";
  import TraktPage from "$lib/sections/layout/TraktPage.svelte";
  import CreditsPaginatedList from "$lib/sections/lists/CreditsPaginatedList.svelte";
  import CreditsPositionDropdown from "$lib/sections/lists/components/CreditsPositionDropdown.svelte";
  import { useCreditsPositionSelector } from "$lib/sections/lists/stores/useCreditsPositionSelector";
  import NavbarStateSetter from "$lib/sections/navbar/NavbarStateSetter.svelte";
  import { DEFAULT_SHARE_COVER } from "$lib/utils/assets";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import { untrack } from "svelte";
  import { usePerson } from "./usePerson";

  const { type, slug }: { type: MediaType; slug: string } = $props();

  const creditsTitle = $derived(
    type === "movie"
      ? m.list_title_movie_credits()
      : m.list_title_show_credits(),
  );

  const slug$ = fromRune(() => slug);
  const { person, isLoading } = usePerson(slug$);

  const { allPositions, selectedPosition, buildPositionHref } =
    useCreditsPositionSelector({ slug$, type: untrack(() => type) });

  const title = $derived.by(() => {
    if ($isLoading || !$person) return creditsTitle;

    return `${$person.name} - ${creditsTitle}`;
  });
</script>

{#snippet headerActions()}
  <CreditsPositionDropdown
    selectedPosition={$selectedPosition}
    allPositions={$allPositions}
    {buildPositionHref}
  />
{/snippet}

<TraktPage audience="all" {title} image={DEFAULT_SHARE_COVER}>
  <NavbarStateSetter
    hasFilters
    header={{
      title,
      actions: headerActions,
    }}
  />

  <CreditsPaginatedList {slug} {type} />
</TraktPage>
