<script lang="ts">
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag";
  import RenderForFeature from "$lib/guards/RenderForFeature.svelte";
  import PersonCreditsDrilldown from "../PersonCreditsDrilldown.svelte";
  import PersonCreditsRedirect from "$lib/sections/lists/PersonCreditsRedirect.svelte";
  import type { PageProps } from "./$types";

  const { params }: PageProps = $props();
</script>

{#snippet legacy()}
  <PersonCreditsDrilldown slug={params.slug} type="movie" />
{/snippet}

<RenderForFeature flag={FeatureFlag.SeeAll3} audience="director">
  {#snippet enabled()}
    <RenderForFeature flag={FeatureFlag.PeopleHeaderMasthead} audience="director">
      {#snippet enabled()}
        <PersonCreditsRedirect slug={params.slug} type="movie" />
      {/snippet}

      {@render legacy()}
    </RenderForFeature>
  {/snippet}

  {@render legacy()}
</RenderForFeature>
