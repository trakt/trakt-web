import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { waitFor } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import YirTrendsScene from './YirTrendsScene.svelte';

describe('YirTrendsScene', () => {
  it('should render every month when the same title trends twice', async () => {
    const items = [1, 2].map((month) => ({
      month,
      watchers: 10,
      watched: false,
      entry: ShowSiloMappedMock,
    }));

    const { container } = renderComponent(YirTrendsScene, {
      props: { id: 'trends', index: 0, type: 'shows', items, year: 2026 },
    });

    await waitFor(() =>
      expect(container.querySelectorAll('.yir-trends li')).toHaveLength(2),
    );
  });
});
