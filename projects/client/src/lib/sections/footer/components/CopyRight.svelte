<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";

  const currentYear = new Date().getFullYear();
  const copyright = `© 2010–${currentYear} trakt, inc.`;
</script>

<p class="trakt-copyright tag">
  <span class="copyright-part tag">
    {copyright}
    {m.text_copyright_notice()}
  </span>
  <span class="copyright-part tag">{m.text_copyright_crafted_by()}</span>
</p>

<style lang="scss">
  .trakt-copyright {
    color: color-mix(in srgb, var(--color-text-secondary) 70%, transparent);

    .copyright-part {
      display: inline-block;
    }
  }
</style>
