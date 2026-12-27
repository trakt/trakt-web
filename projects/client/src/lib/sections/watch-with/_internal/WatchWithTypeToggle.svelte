<script lang="ts">
  import Toggler from "$lib/components/toggles/Toggler.svelte";
  import { useToggler } from "$lib/components/toggles/useToggler.ts";
  import type { MediaType } from "$lib/requests/models/MediaType.ts";

  const {
    type,
    onChange,
  }: { type?: MediaType; onChange: (type?: MediaType) => void } = $props();

  const { options } = useToggler("discover");
</script>

<Toggler
  value={type ?? "media"}
  {options}
  variant="selected-label"
  onChange={(value) => onChange(value === "media" ? undefined : value)}
/>
