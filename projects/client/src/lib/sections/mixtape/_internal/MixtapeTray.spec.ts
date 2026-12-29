import type { MediaInputDefault } from '$lib/models/MediaInput.ts';
import { RecommendedMoviesMappedMock } from '$mocks/data/recommendations/mapped/RecommendedMoviesMappedMock.ts';
import { fireEvent, render, screen } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import MixtapeTray from './MixtapeTray.svelte';

const lookup = vi.hoisted(() => ({
  finish: (_: { uri: string }) => {},
}));

vi.mock('$lib/features/image/components/resolveEnvironmentUri.ts', () => ({
  resolveEnvironmentUri: () =>
    new Promise((resolve) => (lookup.finish = resolve)),
}));

const picked: MediaInputDefault[] = RecommendedMoviesMappedMock.slice(0, 1);
const props = {
  picks: picked.map(({ id }) => id),
  picked,
  removeHref: () => '/',
  onAdd: () => {},
};

describe('MixtapeTray', () => {
  const errors: unknown[] = [];
  const onRejection = (reason: unknown) => errors.push(reason);

  beforeEach(() => {
    errors.length = 0;
    process.on('unhandledRejection', onRejection);
  });

  afterEach(() => {
    process.off('unhandledRejection', onRejection);
  });

  it('should survive a title going away while a failed poster is looked up', async () => {
    const { rerender } = render(MixtapeTray, props);
    await fireEvent.error(screen.getByRole('img'));

    await rerender({ picked: [] });
    lookup.finish({ uri: '' });
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(errors).toEqual([]);
    expect(screen.queryByRole('img')).toBeNull();
  });
});
