import { describe, expect, it } from 'vitest';
import { buildCheckoutReturnUrls } from './buildCheckoutReturnUrls.ts';
import { parseVipParams } from './parseVipParams.ts';

const ORIGIN = 'https://app.trakt.tv';

describe('util: buildCheckoutReturnUrls', () => {
  const { successUrl, cancelUrl } = buildCheckoutReturnUrls({
    origin: ORIGIN,
    plan: 'two_years',
    source: 'soundtrack-drawer',
    flow: 'renew',
  });

  it('should send both urls back to the vip page', () => {
    expect(new URL(successUrl).pathname).toBe('/vip');
    expect(new URL(cancelUrl).pathname).toBe('/vip');
  });

  it('should keep source, plan and flow on the success url', () => {
    expect(parseVipParams(new URL(successUrl))).toEqual({
      source: 'soundtrack-drawer',
      plan: 'two_years',
      flow: 'renew',
      checkout: null,
      from: null,
    });
  });

  it('should mark the cancel url as canceled and keep the rest', () => {
    expect(parseVipParams(new URL(cancelUrl))).toEqual({
      source: 'soundtrack-drawer',
      plan: 'two_years',
      flow: 'renew',
      checkout: 'canceled',
      from: null,
    });
  });

  it('should add a cache buster to both urls', () => {
    expect(new URL(successUrl).searchParams.has('_cb')).toBe(true);
    expect(new URL(cancelUrl).searchParams.has('_cb')).toBe(true);
  });

  it('should leave the success url without a canceled marker', () => {
    expect(new URL(successUrl).searchParams.has('checkout')).toBe(false);
  });

  it('should omit the source param for a direct visit', () => {
    const urls = buildCheckoutReturnUrls({
      origin: ORIGIN,
      plan: 'monthly',
      source: 'direct',
      flow: 'new',
    });

    expect(new URL(urls.successUrl).searchParams.has('source')).toBe(false);
    expect(parseVipParams(new URL(urls.successUrl)).source).toBe('direct');
  });

  it('should use a trusted return url as the success url', () => {
    const urls = buildCheckoutReturnUrls({
      origin: ORIGIN,
      plan: 'two_years',
      source: 'direct',
      flow: 'new',
      returnUrl: 'https://trakt.tv/thanks',
    });

    expect(urls.successUrl).toBe('https://trakt.tv/thanks');
    expect(new URL(urls.cancelUrl).pathname).toBe('/vip');
  });

  it('should ignore an untrusted return url', () => {
    const urls = buildCheckoutReturnUrls({
      origin: ORIGIN,
      plan: 'two_years',
      source: 'direct',
      flow: 'new',
      returnUrl: 'https://evil.com/',
    });

    expect(new URL(urls.successUrl).pathname).toBe('/vip');
  });

  it('should carry the page the user came from on both urls', () => {
    const urls = buildCheckoutReturnUrls({
      origin: ORIGIN,
      plan: 'yearly',
      source: 'navbar',
      flow: 'new',
      from: '/users/sean',
    });

    expect(parseVipParams(new URL(urls.successUrl)).from).toBe('/users/sean');
    expect(parseVipParams(new URL(urls.cancelUrl)).from).toBe('/users/sean');
  });
});
