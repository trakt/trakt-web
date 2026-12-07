<script lang="ts">
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import Redirect from "$lib/components/router/Redirect.svelte";
  import RenderForFeature from "$lib/guards/RenderForFeature.svelte";
  import TraktPage from "$lib/sections/layout/TraktPage.svelte";
  import SocialHub from "$lib/sections/social/SocialHub.svelte";
  import { DEFAULT_SHARE_COVER } from "$lib/utils/assets.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import type { PageProps } from "./$types";

  const { params }: PageProps = $props();
</script>

<TraktPage
  audience="vip"
  image={DEFAULT_SHARE_COVER}
  title={m.page_title_social_hub()}
  isIndexable={false}
>
  <RenderForFeature flag={FeatureFlag.SocialHub}>
    {#snippet enabled()}
      <SocialHub slug={params.slug} />
    {/snippet}
    <Redirect to={UrlBuilder.home()} />
  </RenderForFeature>
</TraktPage>
