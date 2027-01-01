<script lang="ts">
  import Drawer from "$lib/components/drawer/Drawer.svelte";
  import RecapHero from "./RecapHero.svelte";
  import type { RecapDrawerShellProps } from "./RecapDrawerShellProps.ts";

  const {
    onClose,
    isVip,
    image,
    heading,
    label,
    note,
    duration,
    action,
    children,
  }: RecapDrawerShellProps = $props();
</script>

<Drawer
  {onClose}
  variant={isVip ? "vip" : "default"}
  headerVariant="overlay"
  headerSurface="none"
  size="large"
>
  <div
    class="trakt-recap-drawer-shell"
    data-audience={isVip ? "vip" : "standard"}
  >
    <RecapHero {image} {heading} {label} {note} {duration} {action} />

    <div class="recap-drawer-body">
      {@render children()}
    </div>
  </div>
</Drawer>

<style lang="scss">
  .trakt-recap-drawer-shell {
    --recap-card-background: linear-gradient(
      135deg,
      color-mix(in srgb, var(--color-text-primary) 6%, var(--color-card-background)),
      color-mix(in srgb, var(--color-text-primary) 2%, var(--color-card-background))
    );
    --recap-card-ring: color-mix(
      in srgb,
      var(--color-text-primary) 8%,
      transparent
    );

    display: flex;
    flex-direction: column;

    &[data-audience="vip"] {
      --recap-card-background: var(--background-vip-card);
      --recap-card-ring: color-mix(
        in srgb,
        var(--color-vip-border-accent) 22%,
        transparent
      );
      --recap-face-ring: color-mix(
        in srgb,
        var(--color-vip-border-accent) 45%,
        transparent
      );
    }

    .recap-drawer-body {
      display: flex;
      flex-direction: column;
      gap: var(--gap-l);
      padding-block: var(--gap-m) var(--gap-xl);
    }
  }
</style>
