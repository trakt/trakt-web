<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import type { LibraryOption } from "../models/LibraryOption";
  import type { YouTubeSpecialOption } from "../models/YouTubeSpecialOption";
  import WhereToWatchRow from "./WhereToWatchRow.svelte";

  type WhereToWatchSpecialRowProps = {
    service: LibraryOption | YouTubeSpecialOption;
    country: string;
  };

  const { service, country }: WhereToWatchSpecialRowProps = $props();

  const name = $derived(service.type === "library" ? "Plex" : "YouTube");
  const text = $derived(
    service.type === "library" ? m.text_library() : m.text_free(),
  );
  const isFanUpload = $derived(
    service.type === "youtube-special" && !service.isOfficial,
  );
</script>

{#snippet meta()}
  <span>{text}</span>
  {#if isFanUpload}
    <span class="tag secondary">· {m.tag_label_fan_upload()}</span>
  {/if}
{/snippet}

<WhereToWatchRow source={service.source} {name} {country} {service} {meta} />
