<script lang="ts">
  import type { MatchProfileProps } from "$lib/sections/summary/components/sentiment/MatchProfileProps.ts";
  import { useMatch } from "$lib/sections/summary/components/sentiment/useMatch.ts";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import type { Snippet } from "svelte";
  import type { TodayMedia } from "../models/TodayMedia.ts";

  type TodayMatch = Omit<MatchProfileProps, "media" | "size">;

  const {
    media,
    content,
  }: { media: TodayMedia; content: Snippet<[TodayMatch | null]> } = $props();

  const { match, kind, reasons, taste, isLoading } = useMatch(
    fromRune(() => ({ type: media.type, id: media.id })),
  );
</script>

{#if $match !== null}
  {@render content({
    score: $match,
    kind: $kind,
    reasons: $reasons,
    taste: $taste,
  })}
{:else if $isLoading}
  {@render content(null)}
{/if}
