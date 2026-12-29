<script lang="ts">
  import PersonCreditsPage from "../PersonCreditsPage.svelte";
  import type { PageProps } from "./$types";

  const { params }: PageProps = $props();
</script>

<PersonCreditsPage type="movie" slug={params.slug} />
