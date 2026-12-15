import { render, screen } from '@testing-library/svelte';
import { afterEach, describe, expect, it } from 'vitest';
import VipReturnCard from './VipReturnCard.svelte';

const visit = (path: string) => {
  window.history.replaceState(null, '', path);
  render(VipReturnCard);
};

describe('VipReturnCard', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/');
  });

  it('should offer a way back to the page the user came from', () => {
    visit('/vip?source=navbar&checkout=confirmed&from=%2Fusers%2Fsean');

    expect(screen.getByRole('link').getAttribute('href')).toBe('/users/sean');
  });

  it('should welcome a new vip without a way back when there is none', () => {
    visit('/vip?checkout=confirmed');

    expect(screen.getByRole('heading')).toBeTruthy();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('should stay hidden on a plain visit', () => {
    visit('/vip');

    expect(screen.queryByRole('heading')).toBeNull();
  });

  it('should stay hidden for a vip who opened the page from a link', () => {
    visit('/vip?source=account-settings&from=%2Fsettings');

    expect(screen.queryByRole('heading')).toBeNull();
  });

  it('should not offer a way back to another origin', () => {
    visit('/vip?checkout=confirmed&from=https%3A%2F%2Fevil.example');

    expect(screen.queryByRole('link')).toBeNull();
  });
});
