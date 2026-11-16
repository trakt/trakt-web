<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import ReviewRouteLayout from "$lib/sections/layout/ReviewRouteLayout.svelte";
  import MonthInReviewPage from "$lib/sections/month-in-review/MonthInReviewPage.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import type { PageProps } from "./$types";

  const { params }: PageProps = $props();

  const year = $derived(Number(params.year));
  const month = $derived(Number(params.month));
</script>

<ReviewRouteLayout
  user={params.user}
  title={m.page_title_month_in_review()}
  image={UrlBuilder.api.mirShareableImage({
    slug: params.user,
    year,
    month,
  })}
>
  <MonthInReviewPage slug={params.user} {year} {month} />
</ReviewRouteLayout>
