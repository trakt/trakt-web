import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { screen } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import MobileNavbar from './MobileNavbar.svelte';
import { useNavbarState } from './useNavbarState.ts';

describe('MobileNavbar', () => {
  const { globalSet } = useNavbarState();

  beforeEach(() => globalSet({ mode: 'full' }));
  afterEach(() => globalSet({ mode: 'hidden' }));

  it('should name every icon-only tab', async () => {
    setAuthorization(true);
    renderComponent(MobileNavbar, { props: {} });

    for (const name of ['Home', 'Discover', 'Lists', 'Profile']) {
      expect(await screen.findByRole('link', { name })).toBeInTheDocument();
    }
  });

  it('should keep search one tap away in the same navigation', async () => {
    setAuthorization(true);
    renderComponent(MobileNavbar, { props: {} });

    const search = await screen.findByRole('link', { name: 'Search' });

    expect(search).toHaveAttribute('href', UrlBuilder.search());
    expect(screen.getByRole('navigation')).toContainElement(search);
  });

  it('should keep the avatar out of session recordings', async () => {
    setAuthorization(true);
    renderComponent(MobileNavbar, { props: {} });

    const profile = await screen.findByRole('link', { name: 'Profile' });

    expect(
      profile.querySelector('img')?.closest('[data-hj-suppress]'),
    ).toBeInTheDocument();
  });

  it('should only offer home to signed-out visitors', async () => {
    setAuthorization(false);
    renderComponent(MobileNavbar, { props: {} });

    await screen.findByRole('link', { name: 'Home' });

    expect(screen.getAllByRole('link')).toHaveLength(1);
  });
});
