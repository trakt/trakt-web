<script lang="ts">
  import { replaceState } from "$app/navigation";
  import { page } from "$app/state";
  import { useUser } from "$lib/features/auth/stores/useUser";
  import { toAddressBarShareUrl } from "./_internal/toAddressBarShareUrl";

  const { user } = useUser();

  $effect(() => {
    const url = toAddressBarShareUrl({
      url: page.url,
      shareCode: $user?.shareCode,
    });
    if (!url) return;

    replaceState(url, page.state);
  });
</script>
