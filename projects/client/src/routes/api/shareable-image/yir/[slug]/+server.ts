import type { YirPersonaResult } from '$lib/requests/models/YirPersonaResult.ts';
import type { UserProfile } from '$lib/requests/models/UserProfile.ts';
import { userProfileQuery } from '$lib/requests/queries/users/userProfileQuery.ts';
import { yirPersonaQuery } from '$lib/requests/queries/users/yirPersonaQuery.ts';
import YirShareCard from '$lib/sections/yir/2026/YirShareCard.svelte';
import { toYirShareData } from '$lib/sections/yir/2026/toYirShareData.ts';
import { yirShareCardWidth } from '$lib/sections/yir/2026/yirShareCardWidth.ts';
import { DEFAULT_SHARE_COVER } from '$lib/utils/assets.ts';
import { isHttpUrl } from '$lib/utils/url/isHttpUrl.ts';
import type { RequestHandler } from '@sveltejs/kit';
import { render } from 'svelte/server';
import { isSettledShareImageFresh } from '../../_internal/isSettledShareImageFresh.ts';
import { loadImageSources } from '../../_internal/loadImageSources.ts';
import { respondWithShareImage } from '../../_internal/respondWithShareImage.ts';
import { fetchWithUserAgent } from '../../_internal/fetchWithUserAgent.ts';
import { toShareUser } from '../../_internal/toShareUser.ts';
import { fetchWithBearerToken } from '../_internal/fetchWithBearerToken.ts';
import { loadPersonaShareFonts } from '../_internal/loadPersonaShareFonts.ts';
import { parseYirShareParams } from '../_internal/parseYirShareParams.ts';
import { resolveContainerUnits } from '../_internal/resolveContainerUnits.ts';
import { resolveYirOwnerCredential } from '../_internal/resolveYirOwnerCredential.ts';
import { toYirImagePath } from '../_internal/toYirImagePath.ts';

type YirImageSource = {
  profile: UserProfile;
  isOwnerView: boolean;
  loadResult: () => Promise<YirPersonaResult | null>;
};

type LoadYirImageSourceProps = {
  slug: string;
  year: number;
  fetch: typeof globalThis.fetch;
  slurm?: string;
};

type LoadedYirImageSource = {
  profile: UserProfile | null;
  loadResult: () => Promise<YirPersonaResult | null>;
};

async function loadYirImageSource({
  slug,
  year,
  fetch,
  slurm,
}: LoadYirImageSourceProps): Promise<LoadedYirImageSource> {
  const profile = await userProfileQuery({ slug, slurm, fetch })
    .execute()
    .catch(() => null);

  return {
    profile: profile ?? null,
    loadResult: async () =>
      (
        await yirPersonaQuery({ slug, year, slurm, fetch })
          .execute()
          .catch(() => null)
      )?.persona ?? null,
  };
}

const isPublicProfile = (profile: UserProfile | null): profile is UserProfile =>
  profile != null && !profile.private && !profile.isDeleted;

const isSameSlug = (a: string | Nil, b: string) =>
  a?.toLowerCase() === b.toLowerCase();

const SETTLED_YEAR_CACHE = 'public, max-age=86400, s-maxage=86400';
const OPEN_YEAR_CACHE = 'public, max-age=3600';

export const GET: RequestHandler = (event) => {
  const now = new Date();
  const params = parseYirShareParams({
    slug: event.params.slug ?? '',
    searchParams: event.url.searchParams,
    now,
  });

  if (!params) {
    return new Response('Invalid parameters', { status: 400 });
  }

  const {
    slug,
    year,
    shape,
    shareType,
    isSettled,
    settlesAt,
    hasExplicitYear,
  } = params;

  const loadOwnerImageSource = async (
    fetch: typeof globalThis.fetch,
  ): Promise<YirImageSource | null> => {
    const credential = resolveYirOwnerCredential({
      searchParams: event.url.searchParams,
      token: event.locals.oidcAuth?.token,
    });
    if (!credential) return null;

    const owner = await loadYirImageSource({
      slug: 'me',
      year,
      ...('slurm' in credential
        ? { fetch, slurm: credential.slurm }
        : {
            fetch: fetchWithUserAgent({
              userAgent: event.request.headers.get('user-agent'),
              fetch: fetchWithBearerToken({
                fetch: event.fetch,
                token: credential.token,
              }),
            }),
          }),
    });

    const { profile } = owner;
    if (!profile || profile.isDeleted || !isSameSlug(profile.slug, slug)) {
      return null;
    }

    return { ...owner, profile, isOwnerView: true };
  };

  return respondWithShareImage<YirImageSource>({
    event,
    shareType,
    imagePath: ({ profile }) =>
      toYirImagePath({
        shape,
        slug: profile.slug ?? slug,
        year,
        user: toShareUser(profile),
      }),
    isFresh: (cachedAt) =>
      isSettledShareImageFresh({ cachedAt, now, settlesAt }),
    cacheControl:
      isSettled && hasExplicitYear ? SETTLED_YEAR_CACHE : OPEN_YEAR_CACHE,
    toRedirect: ({ profile }) => (profile.isVip ? null : DEFAULT_SHARE_COVER),
    isPrivate: ({ isOwnerView }) => isOwnerView,
    loadData: async ({ fetch }) => {
      const visitor = await loadYirImageSource({ slug, year, fetch });
      const { profile } = visitor;
      if (isPublicProfile(profile)) {
        return { ...visitor, profile, isOwnerView: false };
      }

      return loadOwnerImageSource(fetch);
    },
    prepare: async ({ data: { profile, loadResult }, timing }) => {
      const result = await timing.measure('persona', loadResult);
      if (!result) return null;

      const data = toYirShareData({
        result,
        user: toShareUser(profile),
        year,
      });
      const avatarUrl = data.user.avatarUrl;
      const urls = avatarUrl && isHttpUrl(avatarUrl) ? [avatarUrl] : [];

      const [images, personaFonts] = await Promise.all([
        timing.measure('images', () =>
          loadImageSources({ urls, fetch: globalThis.fetch }),
        ),
        timing.measure('persona-fonts', () =>
          loadPersonaShareFonts({
            persona: result.persona,
            bucket: event.platform?.env?.R2_WALTER,
            fetch: globalThis.fetch,
          }),
        ),
      ]);

      const loaded = new Set(images.map((image) => image.src));
      const hasAvatar = urls.every((url) => loaded.has(url));
      const { body, head } = render(YirShareCard, {
        props: {
          data: hasAvatar
            ? data
            : { ...data, user: { ...data.user, avatarUrl: null } },
          variant: shareType,
        },
      });

      return {
        html: resolveContainerUnits({
          html: body + head,
          width: yirShareCardWidth(shareType),
        }),
        images,
        fonts: personaFonts.fonts,
        isComplete: hasAvatar && personaFonts.isComplete,
      };
    },
  });
};
