<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import CtaItem from "../../components/cta/CtaItem.svelte";
  import type { Library } from "../models/Library.ts";

  const { library }: { library: Library } = $props();
</script>

{#if library === "plex"}
  <CtaItem cta={{ type: "library" }} variant="placeholder" />
{:else}
  {m.list_placeholder_personal_list_empty()}
{/if}
