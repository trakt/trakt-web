import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { screen } from '@testing-library/svelte';
import { beforeEach, describe, expect, it } from 'vitest';
import RecommendationSourcesDrawer from './RecommendationSourcesDrawer.svelte';

const NO_REASON = /We don't have a clear reason for this one yet/;

const renderDrawer = (isLoading: boolean) =>
  renderComponent(RecommendationSourcesDrawer, {
    props: {
      sources: [],
      people: [],
      isLoading,
      title: 'Heretic',
      onClose: () => {},
    },
  });

describe('RecommendationSourcesDrawer', () => {
  beforeEach(() => {
    setAuthorization(true);
  });

  it('should explain that there is no reason instead of staying blank', async () => {
    renderDrawer(false);

    expect(await screen.findByText(NO_REASON)).toBeInTheDocument();
  });

  it('should not claim there is no reason while loading', async () => {
    renderDrawer(true);

    await screen.findByText('Heretic');
    expect(screen.queryByText(NO_REASON)).toBeNull();
  });
});
