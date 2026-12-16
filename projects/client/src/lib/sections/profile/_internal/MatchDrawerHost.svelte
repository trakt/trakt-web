<script lang="ts">
  import { useDiscover } from "$lib/features/filters/useDiscover.ts";
  import MatchDrawer from "../components/MatchDrawer.svelte";
  import type { DisplayableProfileProps } from "../DisplayableProfileProps.ts";
  import { useMatch } from "./useMatch.ts";

  type MatchDrawerHostProps = DisplayableProfileProps & {
    onClose: () => void;
    closesOnBack?: boolean;
  };

  const { slug, profile, onClose, closesOnBack }: MatchDrawerHostProps =
    $props();

  const { mode } = useDiscover();
  const { match } = $derived(useMatch({ slug, mode: $mode }));
</script>

<MatchDrawer match={$match} {profile} {onClose} {closesOnBack} />
