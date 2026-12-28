import { browser } from '$app/environment';
import { take } from 'rxjs';
import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useActionToast } from '$lib/features/action-toast/useActionToast.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { Experiment } from '$lib/features/experiment/models/Experiment.ts';
import type { ExperimentAnalyticsData } from '$lib/features/experiment/models/ExperimentAnalyticsData.ts';
import { useExperiment } from '$lib/features/experiment/useExperiment.ts';
import * as m from '$lib/features/i18n/messages.ts';
import type { ShareApp } from './models/ShareApp.ts';
import type { ShareMethod } from './models/ShareMethod.ts';
import type { DrilldownSource } from '$lib/sections/lists/components/models/DrilldownSource.ts';
import { copyToClipboard } from '$lib/utils/clipboard/copyToClipboard.ts';
import { toShareUrl } from '$lib/utils/url/toShareUrl.ts';
import { toTelegramShareUrl } from '$lib/utils/url/toTelegramShareUrl.ts';
import { toWhatsAppShareUrl } from '$lib/utils/url/toWhatsAppShareUrl.ts';

type ShareData = {
  title: string;
  url: string;
  text?: string;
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

const IgnoredShareErrors: ReadonlySet<string> = new Set([
  // User dismissed the share sheet.
  'AbortError',
  // The browser already serializes shares, a previous share is still active.
  'InvalidStateError',
]);

export function useShare(source: DrilldownSource) {
  const { track } = useTrack(AnalyticsEvent.Share);
  const { user } = useUser();
  const { analytics } = useExperiment(Experiment.ShareIcon);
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

  const currentExperimentData = () => {
    let data: ExperimentAnalyticsData = {};
    analytics.pipe(take(1)).subscribe(($analytics) => {
      data = $analytics;
    });
    return data;
  };

  const trackShare = (method?: ShareMethod) =>
    track({
      source: source.id,
      type: source.type,
      ...(method ? { method } : {}),
      ...currentExperimentData(),
    });

  const toLink = (url: string) =>
    toShareUrl({ url, shareCode: currentShareCode() });

  const copyLink = async (url: string) => {
    await copyToClipboard(toLink(url));
    trackShare('copy-link');
  };

  const copyRefusedShare = async (url: string) => {
    const isCopied = await copyLink(url).then(
      () => true,
      () => false,
    );

    notify(
      isCopied
        ? { message: m.text_share_link_copied() }
        : { message: m.text_share_link_copy_failed(), variant: 'error' },
    );
  };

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
      trackShare();
    } catch (error) {
      if (error instanceof Error && IgnoredShareErrors.has(error.name)) {
        return;
      }

      if (error instanceof Error && error.name === 'NotAllowedError') {
        return copyRefusedShare(data.url);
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
    trackShare(app);
  };

  return {
    share,
    shareOnApp,
    copyLink,
    trackShare,
  };
}
