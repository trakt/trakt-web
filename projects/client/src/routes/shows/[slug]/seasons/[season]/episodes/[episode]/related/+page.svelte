<script lang="ts">
  import RelatedPage from "$lib/sections/lists/RelatedPage.svelte";
  import type { PageProps } from "./$types";

  const { params }: PageProps = $props();
</script>

<RelatedPage type="show" slug={params.slug} />
