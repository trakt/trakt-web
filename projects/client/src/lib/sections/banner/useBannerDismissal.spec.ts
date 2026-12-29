import { runQuery } from '$test/beds/query/runQuery.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { beforeEach, describe, expect, it } from 'vitest';
import { useBannerDismissal } from './useBannerDismissal.ts';

const isDismissed = (id: string) =>
  runQuery({
    factory: () => useBannerDismissal(id, 'v1').isDismissed,
    waitFor: () => true,
  });

describe('store: useBannerDismissal', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should remember a dismissed banner', async () => {
    const { dismiss } = await renderStore(() => useBannerDismissal('a', 'v1'));

    dismiss();

    expect(await isDismissed('a')).toBe(true);
    expect(await isDismissed('b')).toBe(false);
  });

  it('should keep the dismissals of banners that were open together', async () => {
    const first = await renderStore(() => useBannerDismissal('a', 'v1'));
    const second = await renderStore(() => useBannerDismissal('b', 'v1'));

    first.dismiss();
    second.dismiss();

    expect(await isDismissed('a')).toBe(true);
    expect(await isDismissed('b')).toBe(true);
  });

  it('should ignore a stored value it cannot read', async () => {
    localStorage.setItem('trakt-dismissed-banners', '{');

    expect(await isDismissed('a')).toBe(false);
  });
});
