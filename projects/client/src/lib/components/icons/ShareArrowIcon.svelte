<script lang="ts">
  const { size = "default" }: { size?: "default" | "small" } = $props();

  const isSmall = $derived(size === "small");
</script>

<svg
  class="trakt-icon-directional"
  width={isSmall ? "21" : "24"}
  height={isSmall ? "18.2" : "24"}
  viewBox={isSmall ? "1.5 3.2 21 18.2" : "0 0 24 24"}
  fill="none"
  xmlns="http://www.w3.org/2000/svg"
>
  <path
    d="M13.7 4.2L21.5 12L13.7 19.8V15.4C8.4 15.4 5.1 16.9 2.5 20.4C3.3 14 7.2 9.6 13.7 8.6V4.2Z"
    stroke="currentColor"
    stroke-width="2"
    stroke-linejoin="round"
  />
</svg>
