import { safeJsonParse } from '$lib/utils/json/safeJsonParse.ts';
import { safeLocalStorage } from '$lib/utils/storage/safeStorage.ts';
import { BehaviorSubject } from 'rxjs';
import { FEATURE_FLAG_LOCAL_STORAGE_KEY } from '../FeatureFlagLocalStorageKey.ts';
import type { FeatureFlagOverrides } from './FeatureFlagContext.ts';
import { featureFlagContextAccessors } from './featureFlagContextAccessors.ts';

export const READ_PREVIEW_FEATURES_LOCAL_STORAGE_KEY =
  'trakt-read-preview-features';

function initializeOverrides(): FeatureFlagOverrides {
  return safeJsonParse<FeatureFlagOverrides>(
    safeLocalStorage.getItem(FEATURE_FLAG_LOCAL_STORAGE_KEY),
    {},
  );
}

function initializeReadFeatures(): ReadonlyArray<string> {
  const storedFeatures = safeJsonParse<unknown>(
    safeLocalStorage.getItem(READ_PREVIEW_FEATURES_LOCAL_STORAGE_KEY),
    [],
  );

  if (!Array.isArray(storedFeatures)) {
    return [];
  }

  return storedFeatures.filter((id): id is string => typeof id === 'string');
}

export function createFeatureFlagContext() {
  const ctx = featureFlagContextAccessors.provide(() => ({
    overrides: new BehaviorSubject(initializeOverrides()),
    readFeatures: new BehaviorSubject(initializeReadFeatures()),
  }));

  return ctx;
}
