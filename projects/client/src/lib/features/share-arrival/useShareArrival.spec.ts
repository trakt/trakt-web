import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { BehaviorSubject } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useShareArrival } from './useShareArrival.ts';

const {
  isAuthorized,
  user,
  track,
  recordShareClickRequest,
  invalidateActions,
  client,
} = vi.hoisted(() => ({
  isAuthorized: { current: null as unknown },
  user: { current: null as unknown },
  track: vi.fn(),
  recordShareClickRequest: vi.fn(),
  invalidateActions: vi.fn(),
  client: { cancelQueries: vi.fn() },
}));

vi.mock('$lib/features/query/_internal/queryClientContext.ts', () => ({
  useQueryClient: () => client,
}));
vi.mock('$lib/features/query/invalidateActions.ts', () => ({
  invalidateActions,
}));

vi.mock('$lib/features/auth/stores/useAuth.ts', () => ({
  useAuth: () => ({ isAuthorized: isAuthorized.current }),
}));
vi.mock('$lib/features/auth/stores/useUser.ts', () => ({
  useUser: () => ({ user: user.current }),
}));
vi.mock('$lib/features/analytics/useTrack.ts', () => ({
  useTrack: () => ({ track }),
}));
vi.mock('$lib/requests/queries/shares/recordShareClickRequest.ts', () => ({
  recordShareClickRequest,
}));

const route = '/movies/[slug]';
const sharedUrl = new URL(
  'https://app.trakt.tv/movies/the-matrix-1999?share=Xk3mPq2Bf9aQ',
);

describe('useShareArrival', () => {
  beforeEach(() => {
    user.current = new BehaviorSubject({ shareCode: 'Own0Code1234' });
  });
  afterEach(() => vi.clearAllMocks());

  it('will ignore an arrival on a link carrying your own share code', async () => {
    isAuthorized.current = new BehaviorSubject(true);
    user.current = new BehaviorSubject({ shareCode: 'Xk3mPq2Bf9aQ' });

    await useShareArrival().report({ url: sharedUrl, route });

    expect(recordShareClickRequest).not.toHaveBeenCalled();
    expect(track).not.toHaveBeenCalled();
  });

  it('will record the click for a signed-in visitor and report the outcome', async () => {
    isAuthorized.current = new BehaviorSubject(true);
    recordShareClickRequest.mockResolvedValue('recorded');

    await useShareArrival().report({ url: sharedUrl, route });

    expect(recordShareClickRequest).toHaveBeenCalledWith({
      body: { code: 'Xk3mPq2Bf9aQ', url: sharedUrl.toString() },
    });
    expect(track).toHaveBeenCalledWith({ type: 'movie', outcome: 'recorded' });
    expect(invalidateActions).toHaveBeenCalledWith({
      client,
      actions: [InvalidateAction.Share.Click],
    });
  });

  it('will cancel an in-flight recommendation fetch before refreshing', async () => {
    isAuthorized.current = new BehaviorSubject(true);
    recordShareClickRequest.mockResolvedValue('recorded');

    await useShareArrival().report({ url: sharedUrl, route });

    const [cancelOrder] = client.cancelQueries.mock.invocationCallOrder;
    const [invalidateOrder] = invalidateActions.mock.invocationCallOrder;
    expect(cancelOrder).toBeLessThan(invalidateOrder ?? 0);
  });

  it('will refresh who recommended the item for a duplicate click', async () => {
    isAuthorized.current = new BehaviorSubject(true);
    recordShareClickRequest.mockResolvedValue('duplicate');

    await useShareArrival().report({ url: sharedUrl, route });

    expect(invalidateActions).toHaveBeenCalledTimes(1);
  });

  it('will not refresh recommendations for a rejected click', async () => {
    isAuthorized.current = new BehaviorSubject(true);
    recordShareClickRequest.mockResolvedValue('rejected');

    await useShareArrival().report({ url: sharedUrl, route });

    expect(client.cancelQueries).not.toHaveBeenCalled();
    expect(invalidateActions).not.toHaveBeenCalled();
  });

  it('will only report an anonymous arrival when signed out', async () => {
    isAuthorized.current = new BehaviorSubject(false);

    await useShareArrival().report({ url: sharedUrl, route });

    expect(recordShareClickRequest).not.toHaveBeenCalled();
    expect(track).toHaveBeenCalledWith({ type: 'movie', outcome: 'anonymous' });
  });

  it('will report a legacy share=true link as uncredited', async () => {
    isAuthorized.current = new BehaviorSubject(true);

    await useShareArrival().report({
      url: new URL('https://app.trakt.tv/movies/the-matrix-1999?share=true'),
      route,
    });

    expect(recordShareClickRequest).not.toHaveBeenCalled();
    expect(track).toHaveBeenCalledWith({
      type: 'movie',
      outcome: 'uncredited',
    });
  });

  it('will report a failed request without throwing', async () => {
    isAuthorized.current = new BehaviorSubject(true);
    recordShareClickRequest.mockRejectedValue(new Error('offline'));

    await useShareArrival().report({ url: sharedUrl, route });

    expect(track).toHaveBeenCalledWith({ type: 'movie', outcome: 'failed' });
  });

  it('will do nothing on a page without a share param', async () => {
    isAuthorized.current = new BehaviorSubject(true);

    await useShareArrival().report({
      url: new URL('https://app.trakt.tv/movies/the-matrix-1999'),
      route,
    });

    expect(recordShareClickRequest).not.toHaveBeenCalled();
    expect(track).not.toHaveBeenCalled();
  });
});
