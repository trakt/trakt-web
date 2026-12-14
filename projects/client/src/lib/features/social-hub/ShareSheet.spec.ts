import { m } from '$lib/features/i18n/messages.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { screen } from '@testing-library/svelte';
import { BehaviorSubject } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ShareSheet from './ShareSheet.svelte';

const { hub } = vi.hoisted(() => ({ hub: { isActive: null as unknown } }));

vi.mock('$app/environment', () => ({ browser: true }));
vi.mock('./useSocialHub.ts', () => ({ useSocialHub: () => hub }));

const props = {
  title: 'Dune',
  url: 'https://app.trakt.tv/movies/dune-2021',
  source: { id: 'search-menu', type: 'movie' },
  onClose: vi.fn(),
};

describe('ShareSheet', () => {
  beforeEach(() => setAuthorization(true));

  it('should offer the share options without the friends list', async () => {
    hub.isActive = new BehaviorSubject(false);
    renderComponent(ShareSheet, { props });

    expect(await screen.findByText('WhatsApp')).toBeInTheDocument();
    expect(screen.queryByText(m.header_send_to_friends())).toBeNull();
  });

  it('should add the friends list when the social hub is on', async () => {
    hub.isActive = new BehaviorSubject(true);
    renderComponent(ShareSheet, { props });

    expect(await screen.findByText('WhatsApp')).toBeInTheDocument();
    expect(
      await screen.findByText(m.header_send_to_friends()),
    ).toBeInTheDocument();
  });
});
