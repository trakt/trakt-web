<script lang="ts">
  import Redirect from "$lib/components/router/Redirect.svelte";
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import RenderForFeature from "$lib/guards/RenderForFeature.svelte";
  import TraktPage from "$lib/sections/layout/TraktPage.svelte";
  import WatchWith from "$lib/sections/watch-with/WatchWith.svelte";
  import { DEFAULT_SHARE_COVER } from "$lib/utils/assets.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
</script>

<TraktPage
  audience="authenticated"
  image={DEFAULT_SHARE_COVER}
  title={m.page_title_watch_with()}
  isIndexable={false}
>
  <RenderForFeature flag={FeatureFlag.WatchWith}>
    {#snippet enabled()}
      <WatchWith />
    {/snippet}
    <Redirect to={UrlBuilder.home()} />
  </RenderForFeature>
</TraktPage>
