<script lang="ts">
  import ActiveContent from "./_internal/ActiveContent.svelte";
</script>

<svg
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  xmlns="http://www.w3.org/2000/svg"
>
  <ActiveContent>
    <circle cx="9" cy="8" r="3.5" stroke="currentColor" stroke-width="2" />
    <path
      d="M3 20C3 16.6863 5.68629 14.5 9 14.5C12.3137 14.5 15 16.6863 15 20"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
    />
    <path
      d="M15.5 4.6C17.1 5 18.2 6.4 18.2 8C18.2 9.6 17.1 11 15.5 11.4M18 14.8C19.9 15.4 21 17.1 21 19.6"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
    />

    {#snippet active()}
      <circle
        cx="9"
        cy="8"
        r="3.5"
        fill="currentColor"
        stroke="currentColor"
        stroke-width="2"
      />
      <path
        d="M3 20C3 16.6863 5.68629 14.5 9 14.5C12.3137 14.5 15 16.6863 15 20"
        fill="currentColor"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
      />
      <path
        d="M15.5 4.6C17.1 5 18.2 6.4 18.2 8C18.2 9.6 17.1 11 15.5 11.4M18 14.8C19.9 15.4 21 17.1 21 19.6"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
      />
    {/snippet}
  </ActiveContent>
</svg>
