import { browser } from '$app/environment';
import { take } from 'rxjs';
import { useActionToast } from '$lib/features/action-toast/useActionToast.ts';
import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import type { ShareApp } from './models/ShareApp.ts';
import { m } from '$lib/features/i18n/messages.ts';
import type { DrilldownSource } from '$lib/sections/lists/components/models/DrilldownSource.ts';
import { toShareUrl } from '$lib/utils/url/toShareUrl.ts';
import { toTelegramShareUrl } from '$lib/utils/url/toTelegramShareUrl.ts';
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

const AppShareUrls: Readonly<
  Record<ShareApp, (data: { title: string; url: string }) => string>
> = {
  whatsapp: toWhatsAppShareUrl,
  telegram: toTelegramShareUrl,
};
function toAbsoluteUrl(url: string) {
  if (!browser || !url) {
    return url;
  }

  return new URL(url, window.location.origin).toString();
}

function canUseShareSheet(data: Omit<ShareData, 'image'>) {
  return browser && Boolean(navigator.canShare) && navigator.canShare(data);
}

function canCopyLink() {
  return browser && Boolean(navigator.clipboard?.writeText);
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
  const { notify } = useActionToast();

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

  const copyLink = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      notify({ message: m.action_toast_link_copied() });
      track({ source: source.id, type: source.type });
    } catch {
      notify({ message: m.action_toast_link_copy_failed(), variant: 'error' });
    }
  };

  const share = async ({ image, ...data }: ShareData) => {
    const shareData = {
      ...data,
      url: toLink(toAbsoluteUrl(data.url)),
    };

    if (!canUseShareSheet(shareData)) {
      if (canCopyLink()) {
        await copyLink(shareData.url);
      }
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

  const shareOnApp = ({
    title,
    url,
    app,
  }: Omit<ShareData, 'image'> & { app: ShareApp }) => {
    window.open(
      AppShareUrls[app]({ title, url: toLink(url) }),
      '_blank',
      'noopener',
    );
    track({ source: source.id, type: source.type, method: app });
  };

  return {
    share,
    shareOnApp,
    toLink,
    canShare: (data: Omit<ShareData, 'image'>) =>
      canUseShareSheet(data) || canCopyLink(),
  };
}
