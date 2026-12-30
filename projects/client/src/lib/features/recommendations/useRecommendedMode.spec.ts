import { goto } from '$app/navigation';
import { resetGlobalStore } from '$lib/components/toggles/useToggler.ts';
import { FEATURE_FLAG_LOCAL_STORAGE_KEY } from '$lib/features/feature-flag/FeatureFlagLocalStorageKey.ts';
import { FeatureFlag } from '$lib/features/feature-flag/models/FeatureFlag.ts';
import { clone } from '$lib/utils/object/clone.ts';
import { deepAssign } from '$lib/utils/object/deepAssign.ts';
import { ExtendedUsersResponseMock } from '$mocks/data/users/response/ExtendedUserSettingsResponseMock.ts';
import { server } from '$mocks/server.ts';
import { renderStore, setAuthorization } from '$test/beds/store/renderStore.ts';
import { waitForValue } from '$test/readable/waitForValue.ts';
import { http, HttpResponse } from 'msw';
import { firstValueFrom } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useRecommendedMode } from './useRecommendedMode.ts';

function mockUser({ vip, director }: { vip: boolean; director: boolean }) {
  const user = deepAssign(clone(ExtendedUsersResponseMock), {
    user: { vip, vip_ep: vip, director },
  });

  server.use(
    http.get('http://localhost/users/settings', () => HttpResponse.json(user)),
  );
}

function turnOnPreview(flag: FeatureFlag) {
  localStorage.setItem(
    FEATURE_FLAG_LOCAL_STORAGE_KEY,
    JSON.stringify({ [flag]: true }),
  );
}

describe('store: useRecommendedMode', () => {
  beforeEach(() => {
    localStorage.clear();
    resetGlobalStore();
    setAuthorization(true);
  });

  it('should not be available to VIPs without a preview', async () => {
    mockUser({ vip: true, director: false });

    const { isAvailable } = await renderStore(() => useRecommendedMode());

    expect(await waitForValue(isAvailable, false)).toBe(false);
  });

  it('should anticipate for VIPs with the cast & crew preview', async () => {
    turnOnPreview(FeatureFlag.FollowCastCrew);
    mockUser({ vip: true, director: false });

    const { isAnticipated, onModeChange } = await renderStore(() =>
      useRecommendedMode(),
    );
    onModeChange('coming-soon');

    expect(await waitForValue(isAnticipated, true)).toBe(true);
  });

  it('should anticipate for VIPs with the coming soon preview', async () => {
    turnOnPreview(FeatureFlag.AnticipatedRecommendations);
    mockUser({ vip: true, director: false });

    const { isAnticipated, onModeChange } = await renderStore(() =>
      useRecommendedMode(),
    );
    onModeChange('coming-soon');

    expect(await waitForValue(isAnticipated, true)).toBe(true);
  });

  it('should not be available to free users with the coming soon preview', async () => {
    turnOnPreview(FeatureFlag.AnticipatedRecommendations);
    mockUser({ vip: false, director: false });

    const { isAvailable } = await renderStore(() => useRecommendedMode());

    expect(await waitForValue(isAvailable, false)).toBe(false);
  });

  it('should not be available to free users with the cast & crew preview', async () => {
    turnOnPreview(FeatureFlag.FollowCastCrew);
    mockUser({ vip: false, director: false });

    const { isAvailable } = await renderStore(() => useRecommendedMode());

    expect(await waitForValue(isAvailable, false)).toBe(false);
  });

  it('should not anticipate for free users', async () => {
    mockUser({ vip: false, director: false });

    const { isAnticipated } = await renderStore(() => useRecommendedMode());

    expect(await waitForValue(isAnticipated, false)).toBe(false);
  });

  it('should anticipate after a director switches to coming soon', async () => {
    mockUser({ vip: false, director: true });

    const { isAnticipated, onModeChange } = await renderStore(() =>
      useRecommendedMode(),
    );
    onModeChange('coming-soon');

    expect(await waitForValue(isAnticipated, true)).toBe(true);
  });

  it('should stop anticipating after a director switches back to out now', async () => {
    mockUser({ vip: false, director: true });

    const { isAnticipated, onModeChange } = await renderStore(() =>
      useRecommendedMode(),
    );
    onModeChange('coming-soon');
    await waitForValue(isAnticipated, true);
    onModeChange('out-now');

    expect(await waitForValue(isAnticipated, false)).toBe(false);
  });

  it('should not anticipate for free users who picked coming soon', async () => {
    mockUser({ vip: false, director: false });

    const { isAnticipated, onModeChange } = await renderStore(() =>
      useRecommendedMode(),
    );
    onModeChange('coming-soon');

    expect(await waitForValue(isAnticipated, false)).toBe(false);
  });

  describe('scope: page', () => {
    afterEach(() => {
      window.history.replaceState({}, '', '/');
      vi.mocked(goto).mockClear();
    });

    it('should start from the saved choice', async () => {
      mockUser({ vip: false, director: true });

      const { page } = await renderStore(() => {
        useRecommendedMode().onModeChange('coming-soon');
        return { page: useRecommendedMode({ scope: 'page' }) };
      });

      expect(await waitForValue(page.isAnticipated, true)).toBe(true);
    });

    it('should prefer the choice in the url', async () => {
      window.history.replaceState({}, '', '/?recommended_mode=coming-soon');
      mockUser({ vip: false, director: true });

      const { isAnticipated } = await renderStore(() =>
        useRecommendedMode({ scope: 'page' }),
      );

      expect(await waitForValue(isAnticipated, true)).toBe(true);
    });

    it('should not change the saved choice', async () => {
      mockUser({ vip: false, director: true });

      const { saved, page } = await renderStore(() => ({
        saved: useRecommendedMode(),
        page: useRecommendedMode({ scope: 'page' }),
      }));
      page.onModeChange('coming-soon');

      const target = vi.mocked(goto).mock.calls.at(0)?.at(0);
      expect(String(target)).toContain('recommended_mode=coming-soon');
      expect((await firstValueFrom(saved.current)).value).toBe('out-now');
    });
  });
});
