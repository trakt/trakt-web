import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { describe, expect, it } from 'vitest';
import { yirDetailQuery } from './yirDetailQuery.ts';

describe('yirDetailQuery', () => {
  it('should refetch when a preparing persona is ready', () => {
    const { queryKey } = yirDetailQuery({ slug: 'me', year: 2026 });

    expect(queryKey).to.include(InvalidateAction.Yir.PersonaReady);
  });
});
