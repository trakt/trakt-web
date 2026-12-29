import { useSendShares } from '$lib/features/social-hub/useSendShares.ts';
import { useShareSheet } from '$lib/features/social-hub/useShareSheet.ts';
import type { UserProfile } from '$lib/requests/models/UserProfile.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import { BehaviorSubject } from 'rxjs';
import type { SendableTitle } from './SendableTitle.ts';

type SendTitleParams = {
  title: SendableTitle;
  friend: UserProfile | null;
  source: string;
};

export function useSendTitle() {
  const { sendShares } = useSendShares();
  const { open } = useShareSheet();
  const busyKey = new BehaviorSubject<string | null>(null);

  const sendTitle = async ({ title, friend, source }: SendTitleParams) => {
    const url = UrlBuilder.media(title.type, title.slug);

    if (friend == null) {
      open({
        title: title.title,
        url,
        image: title.poster,
        source: { id: source, type: title.type },
      });
      return true;
    }

    busyKey.next(title.key);
    const isSent = await sendShares({ url, source, friends: [friend] });
    busyKey.next(null);

    return isSent;
  };

  return { sendTitle, busyKey: busyKey.asObservable() };
}
