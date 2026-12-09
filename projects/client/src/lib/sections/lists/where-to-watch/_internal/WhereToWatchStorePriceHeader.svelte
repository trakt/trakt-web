<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
</script>

<span class="store-price-header">
  <span>{m.text_rent()}</span>
  <span>{m.text_buy()}</span>
</span>

<style lang="scss">
  .store-price-header {
    display: flex;
    gap: var(--gap-s);

    span {
      min-width: var(--ni-52);
      text-align: end;
      white-space: nowrap;
      font-size: var(--ni-10);
      font-weight: 700;
      line-height: var(--ni-12);
      letter-spacing: 0.13em;
      text-transform: uppercase;
      color: var(--color-text-secondary);
    }
  }
</style>
