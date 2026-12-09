<script lang="ts">
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";

  const {
    name,
    avatar,
  }: {
    name: string;
    avatar: { url: string } | null;
  } = $props();

  const initials = $derived(
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join(""),
  );
</script>

<span class="yir-crew-avatar">
  {#if avatar}
    <CrossOriginImage src={avatar.url} alt="" />
  {:else}
    <span class="yir-crew-initials" aria-hidden="true">{initials}</span>
  {/if}
</span>

<style lang="scss">
  .yir-crew-avatar {
    display: grid;
    place-items: center;
    flex-shrink: 0;
    width: var(--ni-40);
    aspect-ratio: 1;
    border-radius: 50%;
    overflow: hidden;
    background: var(--color-yir-surface-chip);

    :global(img) {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .yir-crew-initials {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.08em;
    color: var(--color-yir-text-secondary);
  }
</style>
