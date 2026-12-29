<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import FriendsIcon from "$lib/components/icons/FriendsIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
</script>

<div class="trakt-social-empty">
  <span class="empty-mark"><FriendsIcon /></span>
  <h2>{m.header_share_no_friends()}</h2>
  <p class="secondary">{m.text_watch_with_no_friends()}</p>
  <p class="small secondary">{m.text_share_empty_vip_hint()}</p>
  <Button
    href={`${UrlBuilder.about()}#meet-the-team`}
    label={m.link_text_watch_with_find_people()}
    color="purple"
    style="outline"
    size="small"
  >
    {m.link_text_watch_with_find_people()}
  </Button>
</div>

<style>
  .trakt-social-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--gap-s);

    padding-block: var(--ni-48);
    text-align: center;

    .empty-mark {
      display: flex;
      align-items: center;
      justify-content: center;

      width: var(--ni-64);
      height: var(--ni-64);
      border-radius: 50%;

      background-color: var(--color-card-background);

      :global(svg) {
        width: var(--ni-32);
        height: var(--ni-32);
      }
    }

    p {
      max-width: var(--ni-320);
    }
  }
</style>
