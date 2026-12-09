<script lang="ts">
  import { page } from "$app/state";
  import Redirect from "$lib/components/router/Redirect.svelte";
  import { crewPositionSchema } from "$lib/requests/models/CrewPosition";
  import type { MediaType } from "$lib/requests/models/MediaType";
  import { buildExpandedCreditsUrl } from "$lib/utils/url/buildExpandedCreditsUrl";

  const { slug, type }: { slug: string; type: MediaType } = $props();

  const position = $derived(
    crewPositionSchema.safeParse(
      page.url.searchParams.get(`${type}s`)?.toLowerCase(),
    ).data,
  );
</script>

<Redirect
  to={buildExpandedCreditsUrl({
    slug,
    type,
    position,
    params: page.url.searchParams,
  })}
/>
