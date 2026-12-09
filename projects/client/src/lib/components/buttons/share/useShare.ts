import { browser } from '$app/environment';
import { take } from 'rxjs';
import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import type { DrilldownSource } from '$lib/sections/lists/components/models/DrilldownSource.ts';
import { toShareUrl } from '$lib/utils/url/toShareUrl.ts';
import { toWhatsAppShareUrl } from '$lib/utils/url/toWhatsAppShareUrl.ts';

type ShareData = {
  title: string;
  url: string;
  image?: string;
};

function warmImage(image: string | Nil) {
  if (!image) {
    return;
  }

  fetch(image, { priority: 'low' }).catch(() => undefined);
}

const IgnoredShareErrors: ReadonlySet<string> = new Set([
  // User dismissed the share sheet.
  'AbortError',
  // The browser already serializes shares, a previous share is still active.
  'InvalidStateError',
]);

export function useShare(source: DrilldownSource) {
  const { track } = useTrack(AnalyticsEvent.Share);
  const { user } = useUser();

  // navigator.share needs the tap's transient activation, so the code is read
  // synchronously from the already-loaded settings instead of awaited.
  const currentShareCode = () => {
    let shareCode: string | Nil = null;
    user.pipe(take(1)).subscribe(($user) => {
      shareCode = $user?.shareCode;
    });
    return shareCode;
  };

  const toLink = (url: string) =>
    toShareUrl({ url, shareCode: currentShareCode() });

  const share = async ({ image, ...data }: ShareData) => {
    const shareData = {
      ...data,
      url: toLink(data.url),
    };
    const isShareable =
      browser && Boolean(navigator.canShare) && navigator.canShare(shareData);
    if (!isShareable) {
      return;
    }

    warmImage(image);

    try {
      await navigator.share(shareData);
      track({ source: source.id, type: source.type });
    } catch (error) {
      if (error instanceof Error && IgnoredShareErrors.has(error.name)) {
        return;
      }

      throw error;
    }
  };

  const shareOnWhatsApp = ({ title, url }: Omit<ShareData, 'image'>) => {
    window.open(
      toWhatsAppShareUrl({ title, url: toLink(url) }),
      '_blank',
      'noopener',
    );
    track({ source: source.id, type: source.type, method: 'whatsapp' });
  };

  return {
    share,
    shareOnWhatsApp,
    toLink,
  };
}
