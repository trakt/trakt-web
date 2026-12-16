<script lang="ts">
  import { replaceState } from "$app/navigation";
  import { page } from "$app/state";
  import { useUser } from "$lib/features/auth/stores/useUser";
  import { toOwnSlugUrl } from "./toOwnSlugUrl";

  const { user } = useUser();

  $effect(() => {
    const url = toOwnSlugUrl({ url: page.url, slug: $user?.slug });
    if (!url) return;

    replaceState(url, page.state);
  });
</script>
