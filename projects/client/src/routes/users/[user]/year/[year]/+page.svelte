<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import ReviewRouteLayout from "$lib/sections/layout/ReviewRouteLayout.svelte";
  import YirPage from "$lib/sections/yir/YirPage.svelte";
  import type { YirYear } from "$lib/requests/models/YirYear";
  import { useQuery } from "$lib/features/query/useQuery";
  import { userProfileQuery } from "$lib/requests/queries/users/userProfileQuery";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import { map } from "rxjs";
  import type { PageProps } from "./$types";

  const { params }: PageProps = $props();
  const user = $derived(params.user);

  const now = new Date();
  const month = now.getMonth();
  // "all" and concrete years share this route so the header persists across
  // the whole period nav loop without remounting.
  const isAllTime = $derived(params.year === "all");
  const year = $derived<YirYear>(isAllTime ? "all" : Number(params.year));

  const isCurrentYear = $derived(!isAllTime && year === now.getFullYear());
  const isYtd = $derived(isCurrentYear && month > 0 && month < 11);

  const profile = useQuery(
    fromRune(() => user).pipe(
      map((slug) => userProfileQuery({ slug })),
    ),
  );
  const ownerName = $derived(
    $profile.data?.name.first || $profile.data?.username,
  );

  const yearTitle = $derived(
    ownerName
      ? m.page_title_user_year_in_review({ name: ownerName, year: params.year })
      : m.page_title_year_in_review({ year: params.year }),
  );
  const pageTitle = $derived(
    isAllTime
      ? m.page_title_all_time_stats()
      : isYtd
        ? m.page_title_year_to_date()
        : yearTitle,
  );
  const hasPersona = $derived(!isAllTime && Number(year) >= 2026);
  const pageImage = $derived.by(() => {
    if (user === "me") return undefined;
    if (hasPersona) {
      return UrlBuilder.api.yirShareableImage({
        slug: user,
        year: Number(year),
      });
    }

    return UrlBuilder.og.widgets.yir(user, params.year);
  });
</script>

<ReviewRouteLayout {user} title={pageTitle} image={pageImage}>
  <YirPage slug={user} {year} />
</ReviewRouteLayout>
