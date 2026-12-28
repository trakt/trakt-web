import { BehaviorSubject } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useShare } from './useShare.ts';

const { user, track, notify } = vi.hoisted(() => ({
  notify: vi.fn(),
  user: { current: null as unknown },
  track: vi.fn(),
}));

vi.mock('$app/environment', () => ({ browser: true }));
vi.mock('$lib/features/auth/stores/useUser.ts', () => ({
  useUser: () => ({ user: user.current }),
}));
vi.mock('$lib/features/action-toast/useActionToast.ts', () => ({
  useActionToast: () => ({ notify }),
}));
vi.mock('$lib/features/analytics/useTrack.ts', () => ({
  useTrack: () => ({ track }),
}));

const refused = Object.assign(new Error('Permission denied'), {
  name: 'NotAllowedError',
});

const shareData = {
  title: 'The Matrix',
  text: 'Watch The Matrix',
  url: 'https://app.trakt.tv/movies/the-matrix-1999',
};

describe('useShare', () => {
  const share = vi.fn().mockResolvedValue(undefined);

  beforeEach(() => {
    vi.stubGlobal('navigator', { canShare: () => true, share });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('will stamp the signed-in user share code on the shared url', async () => {
    user.current = new BehaviorSubject({ shareCode: 'Xk3mPq2Bf9aQ' });

    await useShare({ id: 'summary', type: 'movie' }).share(shareData);

    expect(share).toHaveBeenCalledWith({
      ...shareData,
      url: 'https://app.trakt.tv/movies/the-matrix-1999?share=Xk3mPq2Bf9aQ',
    });
    expect(track).toHaveBeenCalledOnce();
  });

  it('will track the share icon variant for a signed-in user', async () => {
    user.current = new BehaviorSubject({ id: 42, shareCode: 'Xk3mPq2Bf9aQ' });

    await useShare({ id: 'summary', type: 'movie' }).share(shareData);

    expect(track).toHaveBeenCalledWith({
      source: 'summary',
      type: 'movie',
      experiment: expect.stringMatching(/^share-icon:(control|test)$/),
    });
  });

  it('will track no variant while the user is still loading', async () => {
    user.current = new BehaviorSubject(undefined);

    await useShare({ id: 'summary', type: 'movie' }).share(shareData);

    expect(track).toHaveBeenCalledWith({ source: 'summary', type: 'movie' });
  });

  it('will fall back to share=true without a share code', async () => {
    user.current = new BehaviorSubject({ shareCode: null });

    await useShare({ id: 'summary', type: 'movie' }).share(shareData);

    expect(share).toHaveBeenCalledWith({
      ...shareData,
      url: 'https://app.trakt.tv/movies/the-matrix-1999?share=true',
    });
  });

  it('will fall back to share=true while the user is still loading', async () => {
    user.current = new BehaviorSubject(undefined);

    await useShare({ id: 'summary', type: 'movie' }).share(shareData);

    expect(share).toHaveBeenCalledWith({
      ...shareData,
      url: 'https://app.trakt.tv/movies/the-matrix-1999?share=true',
    });
  });

  it('will warm the share image without sending it to the share sheet', async () => {
    user.current = new BehaviorSubject(undefined);
    const fetchMock = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('fetch', fetchMock);
    const image = 'https://app.trakt.tv/api/shareable-image?type=movie';

    await useShare({ id: 'summary', type: 'movie' }).share({
      ...shareData,
      image,
    });

    expect(fetchMock).toHaveBeenCalledWith(image, { priority: 'low' });
    expect(share).toHaveBeenCalledWith({
      ...shareData,
      url: 'https://app.trakt.tv/movies/the-matrix-1999?share=true',
    });
  });

  it('will copy the full link and track it', async () => {
    user.current = new BehaviorSubject({ shareCode: 'Xk3mPq2Bf9aQ' });
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });

    await useShare({ id: 'search-menu', type: 'movie' }).copyLink(
      shareData.url,
    );

    expect(writeText).toHaveBeenCalledWith(
      'https://app.trakt.tv/movies/the-matrix-1999?share=Xk3mPq2Bf9aQ',
    );
    expect(track).toHaveBeenCalledWith({
      source: 'search-menu',
      type: 'movie',
      method: 'copy-link',
    });
  });

  it('will copy the link when the browser refuses to share', async () => {
    user.current = new BehaviorSubject(undefined);
    const writeText = vi.fn().mockResolvedValue(undefined);
    share.mockRejectedValueOnce(refused);
    vi.stubGlobal('navigator', {
      canShare: () => true,
      share,
      clipboard: { writeText },
    });

    await useShare({ id: 'profile', type: 'own' }).share(shareData);

    expect(writeText).toHaveBeenCalledWith(
      'https://app.trakt.tv/movies/the-matrix-1999?share=true',
    );
    expect(track).toHaveBeenCalledExactlyOnceWith({
      source: 'profile',
      type: 'own',
      method: 'copy-link',
    });
    expect(notify).toHaveBeenCalledExactlyOnceWith({ message: 'Link copied' });
  });

  it('will say so when a refused share cannot be copied either', async () => {
    user.current = new BehaviorSubject(undefined);
    share.mockRejectedValueOnce(refused);

    await useShare({ id: 'profile', type: 'own' }).share(shareData);

    expect(track).not.toHaveBeenCalled();
    expect(notify).toHaveBeenCalledExactlyOnceWith({
      message: "Couldn't copy the link",
      variant: 'error',
    });
  });

  it('will not track a copy that failed', async () => {
    user.current = new BehaviorSubject(undefined);
    vi.stubGlobal('navigator', {});

    await expect(
      useShare({ id: 'search-menu', type: 'movie' }).copyLink(shareData.url),
    ).rejects.toThrow();
    expect(track).not.toHaveBeenCalled();
  });

  it('will not fetch anything without a share image', async () => {
    user.current = new BehaviorSubject(undefined);
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await useShare({ id: 'summary', type: 'movie' }).share(shareData);

    expect(fetchMock).not.toHaveBeenCalled();
  });
});
